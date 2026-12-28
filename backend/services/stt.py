import inspect
import base64


def transcribe(client, clip):
    settings = dict(
        model="saaras:v4",
        language_code=clip["settings"]["language_code"],
        mode="codemix",
    )
    # Older preview SDK builds can pass the same field via request options.
    options = {"max_retries": 0}
    if "timestamp_granularity" in inspect.signature(client.speech_to_text.transcribe).parameters:
        settings["timestamp_granularity"] = "word"
    else:
        options["additional_body_parameters"] = {"timestamp_granularity": "word"}
    result = client.speech_to_text.transcribe(
        file=("take.wav", base64.b64decode(clip["audio"]), "audio/wav"),
        **settings,
        request_options=options,
    )
    words = []
    for item in getattr(result, "words", None) or []:
        fields = item if isinstance(item, dict) else {k: getattr(item, k, None) for k in ("text", "start", "end")}
        words.append({k: fields.get(k) for k in ("text", "start", "end")})
    return dict(
        words=words,
        settings=settings, transcript=result.transcript, request_id=result.request_id
    )
