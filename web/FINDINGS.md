# A comma, six recordings and four misleading digit alerts

[Listen to the public recordings](https://awaazlab.netlify.app/#demos) · 27 December 2026

**Question.** Does omitting a thousands separator in a ₹1,500 payment message change the amount returned by the recognizer?

**Result.** Within each of three languages, the transcript represented ₹1,500 with and without a comma in the input. English and Hindi used words. Marathi returned Arabic numerals for Devanagari digits. Four alerts came from the evaluator expecting digits. No change in the transcribed amount was observed.

| Language | Input pair | Amount in both transcripts | Word error rate per clip | Audio duration, grouped / ungrouped |
| --- | --- | --- | --- | --- |
| English | ₹1,500 / ₹1500 | one thousand five hundred rupees | 83.3% / 83.3% | 3.76 s / 3.76 s |
| Hindi | ₹1,500 / ₹1500 | एक हज़ार पाँच सौ रुपये | 62.5% / 62.5% | 3.44 s / 3.60 s |
| Marathi | ₹१,५०० / ₹१५०० | ₹1500 | 0% / 0% | 3.20 s / 3.92 s |

**Why 83.3%?** In the six-token English reference, a single amount token becomes five tokens. One substitution plus four insertions gives 5/6. The words still denote the intended amount. The original word error rate remains visible.

## Reproduce

1. Choose English, Hindi or Marathi in Demo library. Listen to both takes before selecting the amount you heard. Choose Unclear when appropriate.
2. Reveal both takes, or choose Skip to evidence for a transcript-only inspection. Use Export all findings to get the saved records without audio and compare each original result with currentCheck. Each clip includes its speaker, script, timestamps and timings.
3. To run a fresh experiment, choose Inspect in voice lab and Run automatic retest. This **different experiment** compares digits with a spelled-out amount, using the same speaker, language and tone. It requires a key and up to four calls. Record your own listening verdict before exporting. Neither test establishes a root cause.

## Method and limits

Each language uses one speaker, plain delivery and one synthesis per input with Sarvam’s latest TTS model. Saaras v4 transcribed the 16 kHz WAVs in codemix mode. The recordings were retrieved from the public app. The table reports transcript checks and measured WAV durations. No listener ratings were fabricated or included.

The new check accepts a small dictionary of equivalent rupee phrases in English, Hindi and Marathi for ₹1,500, ₹15,000 and ₹1,50,000 when surrounding text matches. It was developed after seeing these transcripts. These six examples are **regression cases**, not an independent validation set. Unrecognized wording stays open for review. Other tests cover changed amounts, leading zeros, decimal changes and negation.

**Feedback for Sarvam.** Returning a normalized amount and its source span alongside the verbatim transcript would help evaluators distinguish formatting changes from wrong values. Repeat each variant with additional voices and independent fluent listeners before making a pronunciation claim.
