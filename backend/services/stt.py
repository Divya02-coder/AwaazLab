import base64


def transcribe(client, clip):
    settings = dict(
        model="saaras:v4",
        language_code=clip["settings"]["language_code"],
        mode="codemix",
    )
    result = client.speech_to_text.transcribe(
        file=("take.wav", base64.b64decode(clip["audio"]), "audio/wav"),
        **settings,
        request_options={"max_retries": 0},
    )
    return dict(
        settings=settings, transcript=result.transcript, request_id=result.request_id
    )
