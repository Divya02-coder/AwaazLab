# AwaazLab • First run
Use the extracted folder as a separate working copy. The prebuilt React interface is included.
From Windows Command Prompt in the directory containing requirements.txt run

    py -3.11 -m venv .venv
    .venv\Scripts\python.exe -m pip install -r requirements.txt
    .venv\Scripts\python.exe -m backend.main

Paste your key into the hidden terminal prompt and press Enter. Open http://127.0.0.1:8000
Keep this terminal open. Stop with Ctrl+C. No key file is required. Never commit keys.
The app reads SARVAM_API_KEY if already set. This single-user development server is for local use only.

## First experiment
Generate the English example once. Verify that the voice sounds happy, the tag stays silent,
and the place and date are correct. Listen before checking the transcript. Record what you heard.
Use Check transcript once. Save both WAV and JSON before generating the next take.
For a controlled comparison, remove just <happy> and repeat. Treat one pair as exploratory.
Use synthetic examples only. Generation sends text and settings to Sarvam. Review sends the WAV to Sarvam.
Replay and export are local. Only the ten newest clips remain in server memory until shutdown.

The report compares whitespace tokens after NFC normalization, case folding, punctuation splitting
and removal of supported script tags. WER counts substitutions, insertions and deletions divided by
reference length. It can exceed 100%. ∅ marks missing words. Number formatting, spelling and
recognition can cause mismatches. The separate numeric check compares digit strings including
commas and decimal points. It does not interpret number words. Listener notes are manual.
For a Pro 422 verify preview access with the organizer. For 403 verify the key. Wait after a 429.

## Development
Run offline tests with .venv\Scripts\python.exe -m unittest discover -s tests -v
To rebuild after editing React, use Node 22.12+ and run npm ci then npm run build inside frontend.
Start the backend after building. Rebuild after cloning since dist is ignored.
When integrating into an existing checkout, compare files first and merge ignore rules.
Avoid copying .venv, keys or node_modules. Ignoring a file does not untrack it.
