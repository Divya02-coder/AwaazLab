# AwaazLab
A local React + FastAPI workbench for testing Indian language speech synthesis with Bulbul v4 Pro and Saaras v4. Try English, Hindi or Marathi. Preserve the original and investigate a discrepancy with a controlled second take.

## Windows quick start
Use Python 3.11 and, for a Git checkout, Node 22.12+ with npm. The release ZIP includes the built interface and skips Node. From Command Prompt in this directory run

    run.cmd

The launcher installs Python dependencies into .venv and builds React if dist is absent. Paste the key at the hidden prompt or supply SARVAM_API_KEY in your local environment. Open http://127.0.0.1:8000 and use Ctrl+C to stop. Keep API keys outside source files. Preview model access is required. For subsequent launches without dependency installation run

    .venv\Scripts\python.exe -m backend.main

After editing the React source or pulling updates, run these in CMD before restarting

    cd frontend
    npm ci
    npm run build
    cd ..

## Experiments
* Text — choose one of eight stress cases. Try the payment case. Generate once, listen, then check the transcript. Compare amount digits and mark your judgement in the notes.
* Voice — record up to 29 seconds or upload a browser-decodable file (up to 10 MB and 30 seconds). Select language before recording. Listen, transcribe and correct the script before generation. The recording is a reference for comparison. Bulbul uses a preset speaker.
* Delivery — Auto uses a small text keyword list. Plain sends the script unchanged, including any manually entered tags. For a clean comparison use only one tag source. Listen for changes in delivery.
* Investigate — supported test amounts can be written in words. Otherwise tagged scripts can be compared with their untagged version. Review the proposed script before requesting take B. Unsupported cases get no speculative fix. Replay both and verify the meaning and tone by ear.
* Export — save each generated WAV and the JSON report with settings, request IDs, transcripts, timing and notes. The report excludes audio, including the original recording. Save before replacing a case or take. Keep reports private.

## Interpretation
WER uses token-level edit distance against each take's own script, ignoring supported tags and punctuation. It can exceed 100%. Scripts that change between A and B have different references. Compare their meaning manually. Digit checks normalize Indic digits and comma separators, retain leading zeroes and decimals, and do not understand number words. A mismatch can arise in TTS, STT or formatting. Confirm discrepancies by listening.

Acoustic measures use PCM audio, median autocorrelation pitch (75–400 Hz search), RMS dBFS and frame percentage below a relative quiet threshold with a fixed floor. Pitch can be unavailable or incorrect for noise or whispers. Recording gain and speaker differences matter. Neither measurements nor keyword suggestions are validated emotion recognition. No voice cloning or autonomous root cause attribution is performed.

## Privacy and cost
Use only consented audio and synthetic examples. The browser converts recordings to mono 16 kHz WAV locally. Transcribe sends audio through the local backend to Sarvam. Generate sends script and settings. Check sends generated audio. Each button makes one model request without automatic retries. Playback and export are local. Generated clips remain in memory for ten takes or until shutdown. This is a single-user localhost app.

## Offline tests
    .venv\Scripts\python.exe -m unittest discover -s tests -v

Tests use mocked SDK responses and synthetic audio. They do not verify account entitlements. For 403 check key permissions. For 422 check Pro access and settings. For 429 wait before retrying.
