import os, wave
from .evaluation.audio_metrics import metrics
from .evaluation.optimizer import suggestion
from getpass import getpass
from pathlib import Path
from time import perf_counter
from uuid import uuid4
from functools import lru_cache
from collections import OrderedDict
from threading import Lock
from typing import Literal
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sarvamai import SarvamAI
from .services.llm import plan, investigate, BadAnalysis
from .services.tts import generate
from .services.stt import transcribe
from .evaluation.accuracy import TAGS, words, compare

app = FastAPI(title="AwaazLab")
clips = OrderedDict()
lock = Lock()


class Script(BaseModel):
    text: str = Field(min_length=1, max_length=500)
    language_code: Literal["en-IN", "hi-IN", "mr-IN"]
    speaker: str = Field(pattern=r"^[a-z0-9_]{1,80}$")


@lru_cache
def client():
    key = os.getenv("SARVAM_API_KEY", "").strip()
    if not key:
        raise HTTPException(
            503, "Run python -m backend.main and enter the key locally."
        )
    return SarvamAI(api_subscription_key=key, timeout=90)


def call(fn, arg):
    start = perf_counter()
    try:
        result = fn(client(), arg)
    except HTTPException:
        raise
    except BadAnalysis:
        raise HTTPException(
            502,
            "Incomplete or invalid 105B answer. Your script is unchanged. You can continue manually.",
        ) from None
    except Exception as exc:
        code = getattr(exc, "status_code", None)
        reason = {
            400: "Check the script, voice and language.",
            401: "Check your key.",
            403: "Check your key and account permissions.",
            429: "Rate limit. Wait before retrying.",
            422: "Check Pro access and request fields."
            if fn is generate
            else "Check Saaras access and settings.",
        }
        if fn in (plan, investigate):
            for status in (400, 403, 404, 422):
                reason[status] = (
                    "Check your API key, sarvam-105b access and SDK version. Manual review still works."
                )
        hint = reason.get(code, "Check connectivity and service status.")
        if isinstance(exc, httpx.TimeoutException):
            hint = "Timed out. Check usage before retrying."
        raise HTTPException(
            502, f"{fn.__name__} failed ({code or type(exc).__name__}). {hint}"
        ) from None
    result["elapsed_ms"] = round(1000 * (perf_counter() - start))
    return result


class PlanRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500)
    language_code: Literal["en-IN", "hi-IN", "mr-IN"]


@app.post("/api/plan")
def plan_delivery(data: PlanRequest):
    if not words(TAGS.sub(" ", data.text)):
        raise HTTPException(400, "Add words before requesting a delivery plan.")
    result = call(plan, data.model_dump())
    if TAGS.search(data.text):
        result["delivery"] = "Plain"
        result["rationale"] = "Keeping your existing script tags unchanged."
    return result


@app.post("/api/clips")
def create(spec: Script):
    if not words(TAGS.sub(" ", spec.text)):
        raise HTTPException(400, "Add spoken words to the script.")
    clip = call(generate, spec)
    try:
        clip["metrics"] = metrics(clip["audio"])
    except (ValueError, wave.Error, EOFError):
        clip["metrics"] = None
    clip["id"] = uuid4().hex
    with lock:
        clips[clip["id"]] = clip
        if len(clips) > 10:
            clips.popitem(last=False)
    return clip


@app.post("/api/clips/{clip_id}/review")
def review(clip_id: str, body: dict):
    with lock:
        clip = clips.get(clip_id)
    if not clip:
        raise HTTPException(404, "Clip expired. Keep the server running between steps.")
    result = call(transcribe, clip)
    trial, label = suggestion(
        clip["settings"]["text"], clip["settings"]["language_code"]
    )
    review_data = {
        "trial": trial,
        "label": label,
        **result,
        **compare(clip["settings"]["text"], result["transcript"]),
    }

    with lock:
        if clip_id in clips:
            clips[clip_id] = {**clip, "review": review_data}
    return review_data


@app.post("/api/clips/{clip_id}/investigate")
def diagnose(clip_id: str, body: dict):
    with lock:
        clip = clips.get(clip_id)
    if not clip:
        raise HTTPException(404, "Clip expired or missing.")
    review = clip.get("review")
    if review is None:
        raise HTTPException(409, "Check the transcript first.")
    evidence = {
        k: review[k]
        for k in ("transcript", "wer", "expected", "heard", "check_numbers")
    }
    evidence.update(
        script=clip["settings"]["text"], language_code=clip["settings"]["language_code"]
    )
    return call(investigate, evidence)


class Recording(BaseModel):
    language_code: Literal["en-IN", "hi-IN", "mr-IN"]
    audio: str = Field(max_length=1500000, min_length=44)


@app.post("/api/reference")
def reference(data: Recording):
    try:
        measures = metrics(data.audio, limit=30)
    except (ValueError, EOFError, wave.Error):
        raise HTTPException(
            400, "Use a 16-bit WAV recording of up to 30 seconds."
        ) from None
    if measures["quiet_pct"] == 100:
        raise HTTPException(400, "Recording too quiet. Move closer and try again.")
    result = call(
        transcribe,
        dict(audio=data.audio, settings={"language_code": data.language_code}),
    )
    return {**result, "metrics": measures}


dist = Path(__file__).resolve().parents[1] / "frontend" / "dist"
if dist.is_dir():
    app.mount("/", StaticFiles(directory=dist, html=True), name="ui")

if __name__ == "__main__":
    import uvicorn

    if not os.getenv("SARVAM_API_KEY"):
        os.environ["SARVAM_API_KEY"] = getpass("Sarvam API key (hidden): ").strip()
    uvicorn.run(app, host="127.0.0.1", port=8000)
