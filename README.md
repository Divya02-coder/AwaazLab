# AwaazLab

**Did the customer hear ₹1,500 or ₹15,000?**

[Listen blind](https://awaazlab.netlify.app/) · [Check the amount](https://awaazlab.netlify.app/#evidence) · [Compare releases](https://awaazlab.netlify.app/#releases) · [Experiment notes](web/FINDINGS.md)

**Sarvam AI · Beta Testers track · Built solo by Divya P. Nehete**

A multilingual voice QA tool for teams shipping payment confirmations, refunds and verification messages. A word error score can look alarming when a recognizer spells out an amount correctly. A single missing zero can also get lost in an otherwise accurate message. AwaazLab puts the approved script, speech, transcript and listener decision together so a reviewer can investigate the difference.

## Try it in two minutes

The [public demo](https://awaazlab.netlify.app/) needs **no login, test account, microphone or API key**. Use headphones if possible.

1. **Listen blind.** Play takes A and B through to the end. Pick what you heard before revealing the scripts. Only a comma changed between the two inputs.
2. **Check the evidence.** Open the [payment test](https://awaazlab.netlify.app/#evidence) and select English A. Play the full clip. Choose **Matches**, **Unclear** or **Different**. Select the same verdict again to clear it. Replay just the amount at 0.81–2.92 seconds.
3. **Challenge the evaluator.** Try **Extra zero**, then **Same value**. The first should trigger a hold. The second keeps the amount and changes the digits' writing system. These edits affect text only.
4. **Hand off the review.** Choose **Next unreviewed clip** or switch languages. Download test evidence before leaving the page. The JSON keeps pending clips, listener verdicts and automated results separate. It contains no audio. Unclear or different amounts need follow-up.

For a team workflow, [compare two releases](https://awaazlab.netlify.app/#releases) with the included synthetic cases or your own CSV files. The [full guide](GUIDE.md) covers speaker pinning, noise tests, timed replay, imports and exports.

## What did the beta test reveal?

We held the speaker fixed within each language and tested grouped and ungrouped digits in English, Hindi and Marathi. The six recordings all refer to one amount.

| Evidence | Observation |
| --- | --- |
| Original speech and saved Saaras transcripts | Four raw digit alerts. English and Hindi returned words. Marathi returned the value in another numeral format. |
| English A | 83.3% word error against the written script. The amount still reads as fifteen hundred rupees. |
| Text controls on the six references | 18 holds for changed values or currencies and six accepted equivalent formats. |

The phrase rules were developed using these examples. The 24 checks measure regression behavior. They cannot establish model accuracy or what listeners heard. The 11 language presets include English and ten Indian languages. Only three languages have published recordings in this experiment.

**Feedback for Sarvam.** Include a normalized value, currency and corresponding time span alongside the verbatim transcript. That would help a reviewer locate a disputed amount while preserving the original recognition output. [Read the method, timings and limitations](web/FINDINGS.md).

## Sarvam products

| Product | Role and evidence |
| --- | --- |
| Sarvam’s latest TTS model and Saaras v4 | Generate the payment messages and transcribe them. Six saved pairs of audio and text are public. The demo uses manually marked replay ranges. New timed transcriptions can use word timestamps. |
| Sarvam 105B and Sarvam Translate | Suggest delivery and prepare translated test scripts for human review. |
| Document AI, Dictate, Sarvam Prism and Token Factory | Extract a notice, compare edited recognition, check meaning and get a second model opinion. These optional integrations have mocked contract tests. |
| Voice Agents and Content Studio | Optional imports of existing assistant transcripts or dubbing subtitles. Mock-tested and dependent on account access. |

Cowork is a manual export destination. The published test uses the first row. Optional live calls require your own compatible Sarvam credentials and may incur charges.

## Run the hosted edition locally

Use Git, Node.js 22.12+ and npm. From a terminal run

```sh
git clone https://github.com/Divya02-coder/AwaazLab.git
cd AwaazLab
npm ci --prefix web
npm run build --prefix web
npm test --prefix web
node web/preview.mjs
```

Open [local Release checks](http://127.0.0.1:8080/#releases) and choose **Inspect case 1**. The static preview runs the offline checks. Use the [hosted version](https://awaazlab.netlify.app/) for recordings and live API calls. To run the Node functions locally, use Netlify Dev from the project root after building. A fresh local store does not include the hosted recordings. The test suite uses fixtures and mocks, with no paid calls. For the separate Python and FastAPI desktop edition, see [Windows setup](GUIDE.md#getting-started).

### Run a release check offline

Use two UTF-8 CSV files with headers `script,transcript` and matching, unique scripts. Quote amounts containing commas. Sample files are available in Releases.

```sh
node web/gate.mjs baseline.csv candidate.csv > report.json
```

Exit codes are 0 for no text alerts, 1 for review, 2 for hold and 3 for invalid input. A clean text check still requires listening.

## Data and credentials

Use fictional or authorized data. CSV checks run locally. **Connect Sarvam** keeps your key in tab memory and sends it through the Netlify function for live requests. Keep keys out of source files, recordings, reports and commits. Only publish synthetic demo material you have permission to share.
