import {segmentPanel} from "../../web/Segments.jsx";
import "../../web/segments.css";
import { Planner, Investigator } from "./Advisor";
import React, { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { cases, suggest } from "./cases";
import { wav } from "./audio";
import "./style.css";

const Segments=segmentPanel(React);
const source = (a) => "data:audio/wav;base64," + a;
async function post(path, body) {
  const r = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await r.json();
  if (!r.ok)
    throw Error(
      typeof result.detail === "string"
        ? result.detail
        : "Check input length and language.",
    );
  return result;
}
function Sound({ audio, metrics }) {
  return (
    <>
      {metrics && (
        <>
          <div className="wave" aria-hidden>
            {metrics.envelope.map((v, i) => (
              <i key={i} style={{ height: 3 + v * 39 + "px" }} />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-4 text-sm mb-3">
            <span>{metrics.seconds}s</span>
            <span>Pitch {metrics.pitch_hz ?? "—"} Hz</span>
            <span>{metrics.rms_dbfs} dBFS</span>
            <span>{metrics.quiet_pct}% quiet</span>
          </div>
        </>
      )}
      <audio className="w-full" controls src={source(audio)} />
    </>
  );
}
function App() {
  const [index, pick] = useState(0),
    [text, write] = useState(cases[0][3]),
    [mode, change] = useState("Text"),
    [style, direct] = useState("Auto");
  const [voice, record] = useState(""),
    [ref, reference] = useState(null),
    [busy, setBusy] = useState(""),
    [error, fail] = useState(""),
    [takes, save] = useState([]);
  const [advice, setAdvice] = useState(null);
  const recorder = useRef(null);
  const [name, language_code, preset] = cases[index];
  const [chosen, pinVoice] = useState(() => {
    try {
      return localStorage.getItem("awaaz.speaker");
    } catch {
      return null;
    }
  });
  const speaker = chosen ?? preset;
  const valid = /^[a-z0-9_]{1,80}$/.test(speaker);
  function setVoice(v) {
    pinVoice(v);
    try {
      if (v === null) localStorage.removeItem("awaaz.speaker");
      else if (/^[a-z0-9_]{1,80}$/.test(v))
        localStorage.setItem("awaaz.speaker", v);
    } catch {}
  }
  const tone =
    style === "Auto" ? suggest(text) : style === "Plain" ? "" : style;
  const script = (tone ? "<" + tone + ">" : "") + text;
  const blocked = !!busy;
  function clear() {
    setAdvice(null);
    record("");
    reference(null);
    write("");
    save([]);
    direct("Auto");
    fail("");
  }
  async function work(label, fn) {
    if (blocked) return;
    setBusy(label);
    fail("");
    try {
      await fn();
    } catch (e) {
      fail(e.message || "Could not complete this action.");
    } finally {
      setBusy("");
    }
  }
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      fail("Open localhost in Chrome or Edge and enable microphone access.");
      return;
    }
    setBusy("Opening mic");
    fail("");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream),
        parts = [];
      recorder.current = rec;
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = async () => {
        clearTimeout(timer);
        stream.getTracks().forEach((t) => t.stop());
        setBusy("Preparing audio");
        try {
          const a = await wav(new Blob(parts, { type: rec.mimeType }));
          clear();
          record(a);
        } catch (e) {
          fail(e.message);
        } finally {
          setBusy("");
        }
      };
      rec.start();
      setBusy("Recording");
      const timer = setTimeout(() => {
        if (rec.state === "recording") rec.stop();
      }, 29000);
    } catch (e) {
      stream?.getTracks().forEach((t) => t.stop());
      fail("Check microphone permissions or upload an audio file.");
      setBusy("");
    }
  }
  function generate(trial) {
    work("Generating", async () => {
      const sent = trial || script;
      const clip = await post("clips", {
        text: sent,
        language_code,
        speaker: trial ? takes[0].settings.speaker : speaker,
      });
      const take = {
        ...clip,
        delivery_plan: trial ? null : advice,
        delivery_selection: trial ? "controlled retry" : style,
        note: "",
        timestamp: new Date().toISOString(),
        parent: trial ? takes[0].id : null,
      };
      save(trial ? [takes[0], take] : [take]);
    });
  }
  function patch(i, fields) {
    save((old) => old.map((t, j) => (i === j ? { ...t, ...fields } : t)));
  }
  function report() {
    const data = {
      case: mode === "Text" ? name : "Voice reference",
      reference: ref,
      takes: takes.map(({ audio, ...t }) => t),
      method:
        "Round-trip WER compares each generated script with its own transcript. Listen to verify numbers and tone. Pitch and energy do not identify emotion.",
    };
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    link.download = "awaaz-" + takes[0].id + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }
  return (
    <main className="max-w-6xl mx-auto px-5 md:px-12 pb-16">
      <header className="flex items-center justify-between py-5 border-b border-stone-300">
        <strong className="text-xl">
          <span className="text-teal-700">▮❙▮</span> AwaazLab
        </strong>
        <small>VOICE TESTING &nbsp; / &nbsp; 01</small>
      </header>
      <div className="my-7">
        <small>
          BULBUL V4 PRO &nbsp; + &nbsp; SAARAS V4 &nbsp; + &nbsp; SARVAM 105B
        </small>
        <h1 className="text-4xl font-semibold tracking-tight my-2">
          Voice playground
        </h1>
        <p>
          Plan the delivery, listen to the voice and investigate discrepancies.
        </p>
      </div>
      <div role="status" className="mb-3">
        {busy && busy + "…"}
        {error && (
          <p role="alert" className="p-3 bg-red-50 text-red-900">
            {error}
          </p>
        )}
      </div>
      <div className="grid md:grid-cols-2 gap-5 items-start">
        <section>
          <h2>01 &nbsp; Test input</h2>
          <div className="flex gap-2 my-4">
            {["Text", "Voice"].map((k) => (
              <button
                key={k}
                disabled={blocked || mode === k}
                aria-pressed={mode === k}
                onClick={() => {
                  clear();
                  change(k);
                  if (k === "Voice")
                    pick(cases.findIndex((c) => c[1] === language_code));
                  if (k === "Text") write(cases[index][3]);
                }}
              >
                {k}
              </button>
            ))}
          </div>
          <fieldset disabled={blocked}>
            <label>
              {mode === "Text"
                ? "Bharat stress test · choose a case"
                : "Reference language"}
              <select
                value={index}
                onChange={(e) => {
                  const i = Number(e.target.value);
                  pick(i);
                  clear();
                  if (mode === "Text") write(cases[i][3]);
                }}
              >
                {cases.map(([label, lang], i) =>
                  mode === "Text" || i < 3 ? (
                    <option key={i} value={i}>
                      {mode === "Text" ? label + " · " : ""}
                      {lang}
                    </option>
                  ) : null,
                )}
              </select>
            </label>
            <label>
              Speaker ID
              <input
                value={speaker}
                maxLength={80}
                onChange={(e) => setVoice(e.target.value.trim())}
              />
            </label>
            <button onClick={() => setVoice(chosen === null ? speaker : null)}>
              {chosen === null ? "Pin speaker" : "Use language preset"}
            </button>
            <p className="text-sm mb-4">
              {!valid
                ? "Enter lowercase letters, digits or underscores."
                : chosen === null
                  ? "Voice follows the language preset."
                  : "Pinned for new takes across presets."}{" "}
              Controlled retries use the original voice.
            </p>
          </fieldset>
          {mode === "Voice" && (
            <>
              <div className="flex gap-3 items-center flex-wrap">
                <button
                  disabled={blocked && busy !== "Recording"}
                  onClick={() =>
                    busy === "Recording" ? recorder.current.stop() : start()
                  }
                >
                  {busy === "Recording" ? "Stop recording" : "Record · 29s max"}
                </button>
                <label className="upload">
                  Upload audio
                  <input
                    disabled={blocked}
                    className="sr-only"
                    type="file"
                    accept="audio/*"
                    onChange={(e) => {
                      const f = e.target.files[0];
                      e.target.value = "";
                      if (f)
                        work("Preparing audio", async () => {
                          if (f.size > 10000000)
                            throw Error("Use a file below 10 MB.");
                          const a = await wav(f);
                          clear();
                          record(a);
                        });
                    }}
                  />
                </label>
              </div>
              <p className="text-sm my-3">
                Use a recording you have permission to share. It stays local
                until you click Transcribe.
              </p>
              {voice && (
                <>
                  <Sound audio={voice} metrics={ref?.metrics} />
                  {!ref ? (
                    <button
                      className="my-3"
                      disabled={blocked}
                      onClick={() =>
                        work("Transcribing", async () => {
                          const r = await post("reference", {
                            language_code,
                            audio: voice,
                          });
                          reference(r);
                          write(r.transcript);
                        })
                      }
                    >
                      Transcribe with Saaras · 1 call
                    </button>
                  ) : (
                    <p className="my-3">
                      Check the transcript before generating. Edit any mistakes.
                    </p>
                  )}
                </>
              )}
            </>
          )}
          <fieldset disabled={blocked || (mode === "Voice" && !ref)}>
            <label>
              Script
              <textarea
                rows="3"
                value={text}
                onChange={(e) => {
                  setAdvice(null);
                  write(e.target.value);
                }}
              />
            </label>
            <Planner
              current={advice}
              text={text}
              selected={style}
              apply={direct}
              load={() =>
                work("Planning delivery", async () =>
                  setAdvice(await post("plan", { text, language_code })),
                )
              }
            />
            <label>
              Delivery
              <select value={style} onChange={(e) => direct(e.target.value)}>
                {[
                  "Auto",
                  "Plain",
                  "happy",
                  "sad",
                  "angry",
                  "fear",
                  "confused",
                  "whisper",
                  "shout",
                ].map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <p className="text-sm">
              {style === "Auto" ? "Keyword suggestion" : "Selected"} ·{" "}
              {tone || "As written"} · {[...script].length}/500
            </p>
            <button
              className="primary"
              disabled={!valid || !text.trim() || [...script].length > 500}
              onClick={() => generate()}
            >
              Generate clip · 1 Bulbul call
            </button>
          </fieldset>
          <p className="text-sm">
            Export before changing case, mode or recording, or generating a new
            take. These actions replace the current comparison.
          </p>
        </section>
        <div className="grid gap-4 min-w-0">
          <section>
            <div className="flex items-center justify-between gap-2">
              <h2>02 &nbsp; Review audio</h2>
              {takes.length > 0 && (
                <button onClick={report}>Export JSON</button>
              )}
            </div>
            {!takes.length && (
              <div className="py-12 text-center">
                <div
                  className="flex justify-center gap-1 items-center h-20"
                  aria-hidden
                >
                  {[
                    7, 16, 26, 12, 33, 51, 23, 14, 36, 60, 45, 18, 32, 12, 7,
                  ].map((h, i) => (
                    <i
                      key={i}
                      className="rounded bg-teal-600 w-1"
                      style={{ height: h }}
                    />
                  ))}
                </div>
                <b>Ready for your first take</b>
                <p>Listen for names, numbers and tone.</p>
              </div>
            )}
            {takes.map(({ review: r, ...t }, i) => (
              <article
                key={t.id}
                className="mt-5 border-t border-stone-200 pt-4"
              >
                <small>
                  {i ? "B · REVISED" : "A · ORIGINAL"} · AI VOICE ·{" "}
                  {t.elapsed_ms} MS
                </small>
                <p className="my-3">
                  {t.settings.text} · {t.settings.speaker}
                </p>
                <Sound {...t} />
                {t.warnings.map((w, j) => (
                  <p key={j} className="text-amber-800">
                    {w}
                  </p>
                ))}
                <div className="flex gap-2 my-3 flex-wrap">
                  <a href={source(t.audio)} download={"awaaz-" + t.id + ".wav"}>
                    Save WAV
                  </a>
                  {!r && (
                    <button
                      disabled={blocked}
                      onClick={() =>
                        work("Checking", async () =>
                          patch(i, {
                            review: await post("clips/" + t.id + "/review", {}),
                          }),
                        )
                      }
                    >
                      Check transcript · 1 Saaras call
                    </button>
                  )}
                </div>
                {r && (
                  <>
                    <Segments audio={t.audio} words={r.words} transcript={r.transcript} script={t.settings.text}/>
                    <small>SAARAS TRANSCRIPT</small>
                    <p className="my-2">
                      {r.transcript || "No words returned"}
                    </p>
                    {r.check_numbers && (
                      <div className="bg-amber-50 p-3 mb-3 text-amber-900">
                        Check numbers by ear · {r.expected.join(" / ") || "—"} →{" "}
                        {r.heard.join(" / ") || "—"}
                      </div>
                    )}
                    <b>
                      Round-trip word error rate · {(r.wer * 100).toFixed(1)}%
                    </b>
                    {r.edits.map(([a, b], j) => (
                      <div key={j}>
                        {a} → {b}
                      </div>
                    ))}
                    <p className="text-sm my-2">
                      Spelling, formatting or transcription can explain a
                      mismatch. Verify the audio.
                    </p>
                  </>
                )}
                {r && (
                  <Investigator
                    busy={blocked}
                    value={t.investigation}
                    run={() =>
                      work("Investigating", async () =>
                        patch(i, {
                          investigation: await post(
                            "clips/" + t.id + "/investigate",
                            {},
                          ),
                        }),
                      )
                    }
                  />
                )}
                <textarea
                  rows="2"
                  aria-label={"Listener notes " + i}
                  placeholder="What did you hear? Did the tone fit?"
                  value={t.note}
                  onChange={(e) => patch(i, { note: e.target.value })}
                />
              </article>
            ))}
          </section>
          <section>
            <h2>03 &nbsp; Controlled retry</h2>
            {!takes[0]?.review ? (
              <p className="mt-2">
                Check the transcript to look for a controlled retry.
              </p>
            ) : takes.length === 2 ? (
              <p>
                Replay A and B. Compare the spoken meaning and delivery before
                deciding which worked better.
              </p>
            ) : takes[0].review.trial ? (
              <>
                <p className="my-3">{takes[0].review.label}</p>
                <blockquote className="mb-4">
                  {takes[0].review.trial}
                </blockquote>
                <button
                  disabled={blocked || takes[0].review.trial.length > 500}
                  onClick={() => generate(takes[0].review.trial)}
                >
                  Generate B · 1 Bulbul call
                </button>
              </>
            ) : (
              <p>
                No automatic rewrite for this case. Save your notes before
                editing the script.
              </p>
            )}
          </section>
        </div>
      </div>
      <p className="mt-6 text-sm">
        Pitch is estimated from voiced frames. Quiet time includes pauses.
        Microphone levels affect loudness. These measurements alone cannot
        establish emotion.
      </p>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
