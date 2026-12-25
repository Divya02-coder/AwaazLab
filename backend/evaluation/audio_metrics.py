"""Descriptive acoustic measurements. No inference of a speaker's inner state."""

import base64, io, wave
import numpy as np


def metrics(encoded, limit=90):
    with wave.open(io.BytesIO(base64.b64decode(encoded, validate=True)), "rb") as f:
        rate, channels, frames = f.getframerate(), f.getnchannels(), f.getnframes()
        if (
            not 8000 <= rate <= 48000
            or channels not in (1, 2)
            or f.getsampwidth() != 2
            or not 0 < frames <= limit * rate
        ):
            raise ValueError("Unsupported PCM format")
        x = np.frombuffer(f.readframes(frames), dtype="<i2")
        if x.size != frames * channels:
            raise ValueError("Truncated WAV")
        x = x.reshape(-1, channels).mean(axis=1) / 32768
    # Downsample with block averaging for a small CPU budget.
    step = max(1, rate // 8000)
    x = x[: len(x) // step * step].reshape(-1, step).mean(axis=1)
    sr = rate / step
    size = int(sr * 0.04)
    if len(x) < size:
        raise ValueError("Clip too short")
    blocks = np.lib.stride_tricks.sliding_window_view(x, size)[:: size // 2]
    levels = np.sqrt(np.mean(blocks**2, axis=1))
    gate = max(0.003, levels.max() * 0.08)
    pitches = []
    for block in blocks[levels > gate]:
        centered = block - block.mean()
        ac = np.correlate(centered, centered, "full")[size - 1 :]
        lo, hi = int(np.ceil(sr / 400)), int(sr / 75)
        peaks = np.where((ac[1:-1] > ac[:-2]) & (ac[1:-1] >= ac[2:]))[0] + 1
        peaks = peaks[(peaks >= lo) & (peaks <= hi)]
        if len(peaks):
            lag = peaks[np.argmax(ac[peaks])]
            if ac[lag] > 0.4 * ac[0]:
                pitches.append(sr / lag)
    return dict(
        seconds=round(frames / rate, 2),
        pitch_hz=round(float(np.median(pitches))) if len(pitches) >= 4 else None,
        rms_dbfs=round(float(20 * np.log10(max(1e-6, np.sqrt(np.mean(x * x))))), 1),
        quiet_pct=round(float(100 * np.mean(levels <= gate))),
        envelope=[
            round(float(v / max(0.001, levels.max())), 3)
            for v in np.array(
                [b.max() for b in np.array_split(levels, min(64, len(levels)))]
            )
        ],
    )
