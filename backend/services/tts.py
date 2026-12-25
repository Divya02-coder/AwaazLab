import base64
import io
import wave

MODEL = "bulbul:v4-pro"


def generate(client, spec):
    settings = dict(model=MODEL, output_audio_codec="wav", **spec.model_dump())
    result = client.text_to_speech.convert(
        **settings, request_options={"max_retries": 0}
    )
    if len(result.audios) != 1:
        raise ValueError("Expected one clip")
    data = base64.b64decode(result.audios[0], validate=True)
    with wave.open(io.BytesIO(data), "rb") as clip:
        duration = clip.getnframes() / clip.getframerate()
        rate = clip.getframerate()
        if not duration:
            raise ValueError("Empty clip")
    return dict(
        settings=settings,
        audio=result.audios[0],
        seconds=round(duration, 3),
        sample_rate=rate,
        warnings=result.warnings or [],
        request_id=result.request_id,
    )
