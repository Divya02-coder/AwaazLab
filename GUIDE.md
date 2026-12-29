<div align="center">

#  AwaazLab

### Did the customer hear ₹1,500 or ₹15,000?

[**Open AwaazLab →**](https://awaazlab.netlify.app/) · [Voice lab](https://awaazlab.netlify.app/#lab) · [Try a 30-second test](#try-it-in-30-seconds) · [Run locally](#getting-started)

Test whether a multilingual voice assistant preserves the amount, code and payment outcome a customer needs to hear.

![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Sarvam AI](https://img.shields.io/badge/Sarvam_AI-Sarvam's_latest_TTS_model-FF6B35?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Live-success?style=for-the-badge)

**Detect discrepancies • Investigate failures • Evaluate improvements**

Built for the Sarvam AI Hackathon | Beta Testers Track

</div>

---

## Replay just the amount or code

[Open the payment test](https://awaazlab.netlify.app/#evidence), choose English A and press **Replay segment**. Only the amount plays, from 00:00.810 to 00:02.920. Try 0.75×, Loop or ±0.25 s context to hear adjoining sounds. The six original recordings use manually marked ranges tied to their saved creation times. The simulated extra zero changes text only.

For a new take, use **Voice lab → Transcribe**. The app requests [Saaras v4 word timestamps](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/how-to/word-level-timestamps) during the normal transcription call. Pick a detected numeric phrase, or tap any timed word, choose **Extend selection** and tap the other end. Detection covers digits and a limited set of number words, so unfamiliar phrases may need manual selection. Missing word times are never estimated from character positions.

Open **Adjust boundaries and review** to fine-tune the start and end, choose a listening verdict and export a JSON record. Times are in seconds from the start of the full clip. The export omits the text and audio. Keep it with the correct take and export before changing selections. Replay slices the decoded recording locally. No new synthesis or transcription is required for repeat listens.

If the audio agrees with the script but the transcript differs, investigate recognition first. If the audio itself sounds different, review the script and synthesis with another listener. Timestamps are approximate and cannot prove which model made an error.

## [Replay the six-clip payment test](https://awaazlab.netlify.app/#evidence)

**Try Marathi A first.** The script uses ₹१,५०० and the saved Saaras transcript uses ₹1500. Listen, then choose **₹15,000 · Extra zero**. The same screen shows the original evidence and a separately labelled simulated change. No key or new synthesis is needed.

| Check | Observed result |
| --- | --- |
| Compare digit strings on the six published clips | Four alerts because the transcripts used words |
| Check known rupee phrases and currency formatting | Zero remaining text alerts |
| Add a zero, remove a zero or replace ₹ with $ for each reference | 18 holds across six scripts |
| Switch numeral format without changing the value | Six changes accepted |

These are three language pairs for one amount. The 24 simulated checks apply four fixed text variations to each of six references. They do not involve additional audio generations. This is a reproducible regression check, not an estimate of speech accuracy. Download the evidence JSON to inspect every variation, expected severity and observed result by clip. If a recording is missing, only loaded clips count. Retry to complete the set. The browser reuses successful public clip downloads for this page visit. Private recordings and credentialed requests are excluded from this cache. The original audio remains unchanged.

## Would you ship this voice update?

[**Open Release checks**](https://awaazlab.netlify.app/#releases) · [Hear the real recordings](https://awaazlab.netlify.app/#demos/en-IN) · [Review the implementation](web/release.js)

A payment team changes a voice or prompt. In the new build a test code keeps its leading zeros again, but ₹1,500 becomes ₹15,000. Averages hide which customers could hear the wrong amount. AwaazLab compares each version with the approved wording and keeps the remaining risks visible.

**Try the six synthetic cases without a key.** Select **Inspect case 1**. Change the candidate amount back to ₹1,500 in the simulation and recheck. High priority drops from four to three. The Hindi outcome, Marathi amount and refund deadline are still wrong. The simulation edits text only. Always replay the corresponding audio before closing an issue.

### Use your own QA data

1. Open **Compare two CSV files locally** and download the sample baseline and candidate. Use UTF-8 with headers `script,transcript`, 1–100 rows per file, up to 250 KB each. Quote fields containing commas and preserve leading zeros. Both files must use the same unique scripts. Row order can change.
2. **Hold** means digits or tracked terms changed, including selected payment directions, deadlines, currency symbols and AM/PM markers. **Review** means another wording or formatting difference remains. **No text alerts** still requires listening. Equivalent rupee phrases are limited to known forms and matching surrounding text. This rule set can miss meaning changes and flag benign edits.
3. The queue separates new, worsening, persistent, changed, improved and resolved alerts. New or worse counts overlap current severity totals. Select a row to inspect both versions. Download JSON for a build artifact or attach the Markdown brief manually in **Sarvam Cowork** to draft review tasks. Cowork is a manual handoff. These two release exports omit raw text, keys, IDs and audio. Other app exports can include text.
4. A CSV or local SRT stays in the browser. For live imports, use only synthetic or explicitly authorized material. The Netlify function forwards credentials to the relevant Sarvam service. Use scoped keys and avoid real customer calls.

| Optional source | What the app reads | Verification |
|---|---|---|
| [Voice Agents analytics](https://docs.sarvam.ai/api-reference/analytics/transcripts) | One interaction using a separate analytics key. The server receives the transcript and returns assistant turns only. Pick a reply and enter the approved script. | Mocked API tests |
| [Content Studio dubbing](https://docs.sarvam.ai/api-reference/creative-agents-dubbing/export-status) | Looks up a completed, current SRT export by job and language. Uses the signed Sarvam download without forwarding the key. Upload a local SRT if hosted elsewhere. | Mocked API tests and local SRT browser test |

No outbound calls, dubbing jobs or customer messages are initiated. A subtitle check tests written content only. The live connectors require compatible account access.

### Automate a release check

From the repository root with Node 22, run the same comparison used by the hosted app. The command runs offline with no package installation.

```sh
node web/gate.mjs baseline.csv candidate.csv > report.json
```

Exit codes are 0 for no text alerts, 1 for human review, 2 for hold and 3 for input errors. Archive the report alongside the build. This conservative default blocks unresolved issues even if a previous build already had them.

Run `npm ci --prefix web`, `npm run build --prefix web` and `npm test --prefix web` for regression tests. The release suite includes 55 synthetic checks across 11 language presets, 17 additional currency, direction, timing and code cases, CSV alignment, CLI exits, transcript filtering and subtitle imports. These checks measure software behavior. For recorded speech evidence, see [the six published takes](web/FINDINGS.md).

## What a voice QA team can learn in a minute

A bank needs to know whether a listener heard the right amount. A transcript can have high word error even when the value survives. **Four of our six saved transcripts triggered a digit alert because the amount was written in words.** The recordings let anyone check that interpretation. [Read the six observations](web/FINDINGS.md).

## Start with a blind listening test

**[English](https://awaazlab.netlify.app/#demos/en-IN) · [हिन्दी](https://awaazlab.netlify.app/#demos/hi-IN) · [मराठी](https://awaazlab.netlify.app/#demos/mr-IN)**

Listen to both recordings to the end, choose the amounts you heard, then reveal the scripts. **Skip to evidence** bypasses the listening vote. The order of A and B is randomized. Replay and exports require no API key.

Use **Copy blind test link** to invite a fluent listener. Have them return their feedback JSON privately. **Combine listener reviews** processes up to 50 files locally, rejects skipped and incomplete responses, and counts each response ID once. This checks for duplicate exports, not unique people. Only share notes you are comfortable disclosing.

### Run a first-use test

Ask permission to record the screen and share a public link before starting. Hide notifications. Give a new listener just one task, “Find out whether both messages say the same amount.” Avoid coaching or disclosing the answer. Observe where they hesitate. After reveal, ask them to fill **How did the test go?** and **Save listening review**. The app does not record their screen. Keep the JSON private and ask separately before quoting comments. Check the recording link in a signed-out window.

## Trace a discrepancy from a notice to a spoken message

In [Voice lab](https://awaazlab.netlify.app/#lab), a reviewer can isolate where a change first appears. Use synthetic examples. Each live action consumes the connected account’s credits.

| Stage | Action | What to inspect |
|---|---|---|
| Source | **Import a notice** with Document AI | Send a redacted PNG or JPEG of a single notice. Verify OCR before replacing the script. Check an existing job again if needed. |
| Localization | **Translate** with Mayura / Sarvam Translate | Confirm amounts, names and negation with a fluent reader. |
| Delivery | Ask Sarvam 105B for a delivery suggestion | Check the tone before synthesis. |
| Audio | Generate with Bulbul, transcribe with Saaras | Replay the recording alongside the unedited transcript. |
| Editing | **Check meaning → Compare with Dictate** | Compare raw recognition and edited text from the same clip, up to 30 seconds. If finishing fails, do not treat the fallback as an edit. |
| Decision | **Check with Prism** | Inspect separate number and outcome labels. A probability describes a model prediction, never a measured listener success rate. |
| Cross-check | **Second opinion · Gemma 4** via Token Factory | Ask a separate model to quote the difference. Export the selected comparison as JSON and listen before assigning a cause. |

**Try a controlled failure first.** Open the English payment example, check the extra zero in the transcript, then correct the amount. No API key is needed for the local check. With a key, compare Prism and Gemma 4 before and after the correction. Export before editing because changes reset the review.

The new Document AI, Dictate, Prism and Gemma 4 routes have mocked contract tests. The six published recordings provide live evidence for synthesis and transcription only. No independent listener results are claimed.

## Control the speaker

In [Voice lab](https://awaazlab.netlify.app/#lab), the preset follows the selected language. **Pin speaker**, choose a voice or type an ID to keep it across scenarios, languages, translations, uploads and page refreshes. **Use language preset** restores automatic defaults. Only the chosen ID is remembered in browser storage. Device preview uses the browser's voice. Published audio keeps its original speaker.

For a controlled test, choose English, Hindi or Marathi → **Try a stress case** → **Large payment**, **Mixed-language refund** or **Negation**. Under **Retest this amount**, compare digits with words or choose **Compare speakers** and enter a different compatible ID. The second mode keeps the script and delivery identical. Each paired run uses up to four live requests. Confirm voice support and listen before interpreting transcript differences.

## What we found in six real recordings

[Read the experiment and results](web/FINDINGS.md) · [Listen without a key](https://awaazlab.netlify.app/#demos)

Four of six saved transcripts triggered our original digit check because the amount was written in words. The English transcripts had **83.3% word error** and still represented the right amount. We now show the original word error rate alongside a separate check for equivalent rupee phrases. Listen before deciding whether the voice made a mistake.

| Try it | How | Sarvam requests |
|---|---|---|
| Inspect all six results | Demo library → Skip to evidence → Export all findings | 0 |
| Compare scripts and transcripts | Benchmarks → Check your own CSV. Use up to 100 rows with script and transcript columns | 0 |
| Compare digits against words | Voice lab → Retest this amount. Use ₹1,500, ₹15,000 or ₹1,50,000 in English, Hindi or Marathi | 4 |
| Test ASR in white noise | Inspect a published take → Test background noise → Preview noise → Compare transcripts | 0 for preview, 2 for transcription |

The noise test uses deterministic synthetic white noise at a target signal-to-noise ratio of 5, 10 or 20 dB. It measures recognition sensitivity on the same clip. It does not simulate a specific real-world environment.

## A listening experiment for beta testers

**Can a comma change the amount a listener hears?** [Open the demo library](https://awaazlab.netlify.app/#demos) to check which English, Hindi and Marathi pairs are available. Each language has two fixed scripts. Only digit grouping changes within each pair, such as ₹1,500 versus ₹1500.

1. Choose a published pair and listen to A and B in randomized order. Choose the amount you heard, or mark it unclear.
2. Reveal the scripts and Saaras transcripts. Compare your answers with the digits and word error rates. Open a take in Voice lab to inspect its waveform.
3. Add a listening note and export the feedback JSON. The report includes the source scripts, timestamp, language, speaker, synthesis and transcription timings, listener answers and transcript checks. It excludes raw audio and your key. Share it with the library URL.

If the listener hears the intended amount but the transcript differs, investigate recognition and normalization first. If both differ from the script, get a second independent listener and repeat synthesis before attributing the failure to TTS. One pair cannot establish a systematic effect.

**Publishing the first pair** requires access to Sarvam’s latest TTS model. Use Connect Sarvam, check the synthetic scripts and confirm public sharing rights before generating. Each missing take uses one synthesis and one transcription request. Successful takes are stored in Netlify Blobs and publicly replayable without a key. Only server-generated takes from the six fixed inputs are accepted. The first saved take per input is retained. No recordings are bundled in Git. An empty slot means no real recording has been saved for that test.

## Try it in 30 seconds

Open **[awaazlab.netlify.app](https://awaazlab.netlify.app/)**. No sign-in or API key is needed for these sample checks.

1. In **Voice lab**, compare ₹1,500 in the script with ₹15,000 in the sample transcript. Correct the transcript to ₹1,500 and watch the word error rate drop to zero.
2. Select **Hindi** and **Payment status**. Both amounts match, but **सफल** (successful) became **असफल** (unsuccessful). The wording alert shows exactly what to check by ear.
3. In **Benchmarks**, choose **Payment status**, select languages and click **Run sample suite**. Open a flagged row to review it or export the suite as JSON.

### What the public demo tests

The web edition has four scenarios across English, Hindi, Marathi, Tamil, Telugu, Kannada, Gujarati, Bengali, Punjabi, Malayalam and Odia. These are **44 scripted cases**. The language list describes test inputs, not verified live model coverage.

| Scenario | Change to investigate |
|---|---|
| Payment | ₹1,500 becomes ₹15,000 |
| Test code | 004821 loses its leading zeros |
| Travel | 8 becomes 9 |
| Payment status | The amount stays the same but the outcome changes |

**Reproducible sample result.** Selecting all 11 languages for Payment status gives five planted changes and six unchanged controls. The wording check flagged all five changes and none of those controls. No number flags were expected or observed. This checks the comparison code only. It does not measure Sarvam model accuracy.

The wording check compares selected status and negation terms in order. It can flag paraphrases and miss unfamiliar wording. A mismatch is a prompt to listen, not a diagnosis of which model made a mistake.

### Testing real speech

Choose **Connect Sarvam** with your own limited API key. The web app keeps it in tab memory and forwards it through a Netlify function for live requests. Use synthetic data or recordings you have permission to process. Export reviews before refreshing.

- **Sarvam’s latest TTS model** generates speech. **Saaras** transcribes clips. A live benchmark requests both per selected language and consumes your credits.
- **Sarvam 105B** suggests delivery and proposes follow-up checks from text. It does not listen to the recording.
- **Sarvam language detection** compares the script’s detected language and writing system with the voice selection. Code switching can affect the result.
- **Sarvam transliteration** gives reviewers a Latin-script pronunciation guide for Indic text. **Saaras in translation mode** can provide an English rendering of a non-English audio take. Both leave the original comparison untouched. Find them under **Sarvam language checks**.
- **Translate** prepares a target-language script. Check the meaning and numbers with a fluent reviewer before using it as a reference.
- **Device preview** uses the browser voice. Sample transcripts are deliberately constructed examples.

The deployed React app and Netlify functions live in [web/](web/README.md). To test the web edition from the repository root with Node 22, run

```bash
npm ci --prefix web
npm run build --prefix web
npm test --prefix web
```

The local React and FastAPI edition uses `frontend/` and `backend/`. Its presets and API routes differ from the hosted edition.

## Local edition reference

##  Evaluation Methodology

### Word Error Rate

Word Error Rate measures the difference between the reference script and the generated speech transcript.

$$
WER = \frac{S + D + I}{N} \times 100
$$

Where:

- S = Substitutions
- D = Deletions
- I = Insertions
- N = Total words in the reference

### RMS Energy

RMS energy provides a measure of audio signal amplitude.

$$
RMS = \sqrt{\frac{1}{N}\sum_{n=1}^{N}x[n]^2}
$$

### Pitch Estimation

Fundamental frequency is estimated using an autocorrelation-based approach over short audio frames.

### Numerical Verification

The evaluation engine compares numerical expressions after normalizing supported Indic digits and comma separators, while preserving decimal values and leading zeros.

### Evaluation Integrity

AwaazLab treats speech recognition discrepancies as signals requiring investigation.

A transcript mismatch may originate from:

- Speech synthesis errors
- Speech recognition errors
- Text normalization differences
- Alternative valid representations
- Language-specific pronunciation

Human listening remains an important verification step.

Similarly, acoustic characteristics alone cannot reliably establish a speaker's emotional state.

---

##  Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, CSS, Vite |
| Backend | Python, FastAPI |
| Text-to-Speech | Sarvam Bulbul v4 Pro |
| Speech-to-Text | Sarvam Saaras v4 |
| Signal Processing | NumPy, Python Wave |
| Audio Recording | MediaRecorder API |
| Audio Processing | Web Audio API |
| API Validation | Pydantic |
| Testing | Python Unittest, FastAPI TestClient |
| Reporting | JSON, WAV |

---

##  Project Structure

```text
AwaazLab/
│
├── netlify.toml
├── web/                  # Hosted React app and Netlify functions
├── backend/
│   ├── main.py
│   ├── services/
│   │   ├── tts.py
│   │   ├── stt.py
│   │   └── llm.py
│   │
│   ├── evaluation/
│   │   ├── accuracy.py
│   │   ├── audio_metrics.py
│   │   ├── entity_checker.py
│   │   └── optimizer.py
│   │
│   └── simulation/
│       └── noise.py
│
├── frontend/
│   ├── src/
│   │   ├── main.jsx
│   │   ├── audio.js
│   │   ├── cases.js
│   │   └── style.css
│   ├── package.json
│   └── vite.config.js
│
├── tests/
│   ├── test_pipeline.py
│   └── test_voice.py
│
├── requirements.txt
├── run.cmd
├── .gitignore
└── README.md
```

---

## Getting Started

These instructions run the local FastAPI edition.

### Prerequisites

- Python 3.11
- Node.js 22.12+ and npm
- Git
- Sarvam AI API key
- Bulbul v4 Pro preview access

### 1. Clone the repository

```bash
git clone https://github.com/Divya02-coder/AwaazLab.git
cd AwaazLab
```

### 2. Quick Start — Windows

```cmd
run.cmd
```

The launcher creates a virtual environment, installs Python dependencies, builds the frontend when required and starts the application.

Enter your Sarvam API key when prompted.

### 3. Manual Installation

Create and activate a virtual environment.

```cmd
py -3.11 -m venv .venv
.venv\Scripts\activate
```

Install backend dependencies.

```cmd
python -m pip install -r requirements.txt
```

Build the frontend.

```cmd
cd frontend
npm ci
npm run build
cd ..
```

Start the backend.

```cmd
python -m backend.main
```

### 4. Access the Application

- Application — http://127.0.0.1:8000
- API Documentation — http://127.0.0.1:8000/docs

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/clips` | Generate speech and calculate acoustic metrics |
| POST | `/api/reference` | Transcribe and analyse human audio |
| POST | `/api/clips/{clip_id}/review` | Evaluate generated speech and suggest controlled experiments |

---

##  Testing

Run the offline test suite:

```cmd
python -m unittest discover -s tests -v
```

The test suite covers:

- Input validation
- API integration using mocked responses
- Word error calculations
- Numerical discrepancy detection
- Pitch estimation
- Audio validation
- Controlled text rewriting
- API retry behaviour

See [web/test.mjs](web/test.mjs) for the separate web checks, including mocked API calls.

Live model performance benchmarks will be documented separately after controlled evaluation.

---

## Privacy and Responsible Usage

- API credentials are handled by the backend.
- API keys should never be committed to GitHub.
- Live audio actions send clips to Sarvam. Use consented or synthetic clips only.
- Published demo clips persist publicly. Keep private clips out of public reports.
- Evaluation reports exclude raw audio.
- Model requests are explicitly triggered by the user.
- Only synthetic or consented recordings should be used.

The FastAPI edition is intended for local, single-user operation.

---

##  Developer

**Divya P. Nehete**

<div align="center">

### AwaazLab

**Making multilingual voice AI measurable, testable and reliable.**

Built for India's linguistic diversity 🇮🇳

</div>
