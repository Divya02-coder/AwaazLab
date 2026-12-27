<div align="center">

#  AwaazLab

### Who tests the voice behind the AI?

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

## Start with a blind listening test

**[English](https://awaazlab.netlify.app/#demos/en-IN) · [हिन्दी](https://awaazlab.netlify.app/#demos/hi-IN) · [मराठी](https://awaazlab.netlify.app/#demos/mr-IN)**

Listen to both recordings to the end, choose the amounts you heard, then reveal the scripts. **Skip to evidence** bypasses the listening vote. The order of A and B is randomized. Replay and exports require no API key.

Use **Copy blind test link** to invite a fluent listener. Have them return their feedback JSON privately. **Combine listener reviews** processes up to 50 files locally, rejects skipped and incomplete responses, and counts each response ID once. This checks for duplicate exports, not unique people. Only share notes you are comfortable disclosing.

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

## The Problem

Imagine a banking voice assistant reading ₹1,50,000 as ₹15,000.

Imagine a customer support assistant responding cheerfully to a frustrated customer.

Imagine a multilingual voice system struggling with a sentence as simple as:

> माझ्या account मधून ₹२,५०० debit झाले पण transaction successful नाही झालं.

AI-generated speech can sound natural while conveying incorrect information, inappropriate tone or unclear pronunciation.

These problems become particularly challenging in India's multilingual environment, where regional languages, English, financial terminology and numerical expressions frequently appear within the same conversation.

Manually evaluating thousands of generated audio samples is expensive, inconsistent and difficult to scale.

##  Introducing AwaazLab

AwaazLab is a developer-focused platform for testing, evaluating and improving multilingual voice AI.

It combines speech synthesis, speech recognition, digital signal processing and reproducible testing to help developers investigate how voice models behave under real-world Indian language scenarios.

The platform is built around three fundamental questions.

- **What was the AI supposed to say?**
- **What did the AI actually say?**
- **How did the AI sound while saying it?**

---

##  Who Is It For?

| User | Application |
|---|---|
| AI Researchers | Voice model benchmarking and failure analysis |
| Voice AI Developers | Pre-deployment quality assurance |
| Banking & FinTech | Financial amount and numerical verification |
| Customer Support | Speech clarity and delivery evaluation |
| EdTech Platforms | Multilingual educational narration |
| Model Engineering Teams | Reproducible feedback and regression testing |

---

## Core features of the local edition

### 01. Multilingual Voice Playground

Generate and evaluate speech using Sarvam Bulbul v4 Pro.

- Text-based speech generation
- Live microphone recording
- Audio file upload
- English, Hindi and Marathi presets
- Emotion and delivery controls
- Audio playback and downloading
- Keyword-based delivery suggestions

### 02. Bharat Stress Test 🇮🇳

A collection of challenging Indian language test cases designed to investigate voice model behaviour.

| Category | Example |
|---|---|
| Indian Currency | ₹1,500 |
| Hindi-English | आपका ₹1,250 का payment सफल हो गया है। |
| Marathi Currency | तुमच्या खात्यात ₹१,५०० जमा झाले आहेत. |
| Leading Zeros | 004821 |
| Marathi-English | तुमची appointment उद्या सकाळी ८ वाजता आहे. |
| Indian Locations | Your ticket to पुणे is confirmed. |
| Critical Instructions | सावधान! अपना OTP किसी को न बताएं। |
| Expressive Speech | Whispered delivery |

Eight curated test cases are currently available.

### 03. Human vs AI Acoustic Analysis

Record human speech, generate a synthetic version and compare their acoustic characteristics.

Implemented measurements include:

- Fundamental frequency estimation
- RMS audio energy
- Quiet-frame percentage
- Speech duration
- Audio amplitude visualization

These measurements provide evidence about vocal delivery and help users investigate differences between human and synthetic speech.

### 04. Speech Accuracy Evaluation

Generated speech is transcribed using Sarvam Saaras v4 and compared against its reference script.

The evaluation includes:

- Word Error Rate (WER)
- Word substitutions
- Insertions and deletions
- Numerical discrepancies
- Indian numeral normalization
- Leading-zero preservation checks

### 05. Controlled A/B Testing

AwaazLab supports controlled experiments to investigate potential speech generation failures.

**Original input**

> Your payment of ₹1,500 was received.

**Alternative input**

> Your payment of one thousand five hundred rupees was received.

Developers can generate both versions, compare their audio, inspect transcripts and document which representation performs better.

### 06. Reproducible Evaluation Reports

Export structured JSON reports containing:

- Original input
- Model configuration
- Generated transcripts
- Request IDs
- API warnings
- Generation latency
- Acoustic measurements
- Numerical discrepancies
- Listener observations
- A/B comparison results

Generated audio can be downloaded separately for further investigation.

---

## System Architecture

```mermaid
flowchart TD
    A[Text Input] --> D[Voice Configuration]
    B[Human Voice Input] --> C[Saaras v4 Transcription]
    B --> H[Acoustic Analysis]
    C --> D
    D --> E[Bulbul v4 Pro]
    E --> F[Generated Speech]
    F --> G[Saaras v4 Transcription]
    F --> H
    G --> I[Accuracy and Entity Evaluation]
    H --> J[Evaluation Dashboard]
    I --> J
    J --> K[Controlled A/B Testing]
    J --> L[JSON Feedback Report]
    K --> E
```

---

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
- Microphone recordings remain local until transcription is requested.
- Generated clips are temporarily retained in server memory.
- Evaluation reports exclude raw audio.
- Model requests are explicitly triggered by the user.
- Only synthetic or consented recordings should be used.

The FastAPI edition is intended for local, single-user operation.

---

##  Development Roadmap

### Phase 1 — Core Voice Evaluation

- [x] React and FastAPI integration
- [x] Bulbul v4 Pro speech synthesis
- [x] Saaras v4 transcription
- [x] Word Error Rate calculation
- [x] Numerical discrepancy detection
- [x] JSON report generation

### Phase 2 — Acoustic Intelligence

- [x] Human voice recording
- [x] Audio file upload
- [x] Pitch estimation
- [x] RMS energy analysis
- [x] Quiet-frame measurement
- [x] Controlled A/B testing
- [ ] Multilingual speech emotion recognition
- [ ] Speaker-normalized acoustic comparison
- [ ] Context-aware emotion prediction using Sarvam LLM

### Phase 3 — Automated Voice Reliability

- [x] Multilingual batch benchmarking in the web edition
- [ ] Background noise simulation
- [ ] Emotion consistency evaluation
- [ ] Intelligent failure investigation
- [ ] Automated optimization recommendations
- [ ] Model regression testing
- [ ] Interactive analytics dashboard
- [x] Public web deployment with visitor-provided keys

---

##  Research Direction

AwaazLab aims to investigate three key research questions.

1. How reliably can multilingual speech models preserve critical information across Indian languages and mixed-language conversations?

2. How closely can synthetic speech reproduce human expressive delivery across different linguistic contexts?

3. Can controlled modifications to text representation and voice configuration consistently improve speech reliability?

The long-term objective is to establish a reproducible evaluation framework for Indian voice AI systems.

---

##  Developer

**Divya P. Nehete**

<div align="center">

### AwaazLab

**Making multilingual voice AI measurable, testable and reliable.**

Built for India's linguistic diversity 🇮🇳

</div>
