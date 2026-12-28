import { segmentPanel } from "./Segments.jsx";
import { Release } from "./Release.jsx";
import { Notice } from "./Notice.jsx";
import { Audit } from "./Audit.jsx";
import {
  voices,
  validVoice,
  readVoice,
  rememberVoice,
  speakerFor,
  stress,
} from "./voices.js";
import { Retest, Noise, Batch } from "./Retest.jsx";
import { Studio, Tools } from "./Studio.jsx";
import React, { useState as state, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  SlidersHorizontal,
  FlaskConical,
  History,
  KeyRound,
  Check,
  Download,
  Mic,
  FileText,
  Upload,
  Play,
  Pause,
  Square,
  Languages,
  Volume2,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  ArrowLeftRight,
  TriangleAlert,
  ScanLine,
  Plus,
  X,
  Info,
  FileDown,
  ClipboardCheck,
  BookOpen,
  LockKeyhole,
  Trash2,
} from "lucide-react";
import {
  languages as langs,
  tones,
  categories,
  statusSample,
  strip,
  compare,
  measure,
} from "./data.js";
import { wav } from "./audio.js";
const device = "Device preview";
const fixture = (i, c) =>
  c === 3
    ? statusSample(i)
    : langs[i][3 + c].replace(
        /1,500|१,५००|১,৫০০|004821|8|८|৮/,
        ["15,000", "4821", "9"][c],
      );
const initial = (i = 0, c = 0) => ({
  i,
  c,
  script: langs[i][3 + c],
  transcript: fixture(i, c),
  tone: "Plain",
  origin: "Example",
  speaker: langs[i][2],
  note: "",
  review: "Unreviewed",
});
function select(value, options, change, label) {
  return (
    <label className="select">
      {label && <span>{label}</span>}
      <div>
        <select
          aria-label={label || "Choose option"}
          value={value}
          onChange={(e) => change(e.target.value)}
        >
          {options.map((o, i) => (
            <option key={i} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </div>
    </label>
  );
}
const playurl = (a) => "data:audio/wav;base64," + a;
const Segments = segmentPanel(React);
function Player({ encoded, metrics, script, lang, label }) {
  const player = useRef(),
    [running, run] = state(false),
    [progress, set] = state(0);
  function stop() {
    player.current?.pause();
    window.speechSynthesis?.cancel();
    run(false);
  }
  useEffect(() => {
    stop();
    set(0);
    return stop;
  }, [encoded, script, lang]);
  function toggle() {
    if (running) {
      stop();
      return;
    }
    if (encoded) {
      player.current
        .play()
        .then(() => run(true))
        .catch(() => alert("Could not play this file."));
      return;
    }
    if (!window.speechSynthesis) {
      alert("Device speech is unavailable. Try Chrome or upload a recording.");
      return;
    }
    const u = new SpeechSynthesisUtterance(strip(script));
    u.lang = lang;
    u.onend = () => run(false);
    u.onerror = (e) => {
      run(false);
      if (!["interrupted", "canceled"].includes(e.error))
        alert(
          "No suitable voice available. Try a different language or upload audio.",
        );
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    run(true);
  }
  const bars =
    metrics?.peaks ||
    Array.from(
      { length: 125 },
      (_, i) =>
        0.06 +
        Math.abs(Math.sin(i * 0.147) ** 2 * Math.sin(i * 0.055 + 0.55)) *
          (0.48 + 0.57 * Math.abs(Math.sin(i * 12.95))),
    );
  return (
    <div className="player">
      <div className="line">
        <b>
          <AudioLines size={18} />
          {label}
        </b>
        <span>{metrics ? metrics.duration + " s" : "System voice"}</span>
      </div>
      <div className="transport">
        <button
          aria-label={running ? "Pause" : "Play voice"}
          disabled={!encoded && !strip(script)}
          onClick={toggle}
        >
          {running ? (
            <Pause fill="currentColor" />
          ) : (
            <Play fill="currentColor" />
          )}
        </button>
        <div
          aria-hidden
          className={"bars " + (running && !encoded ? "moving" : "")}
        >
          {bars.map((v, i) => (
            <i
              key={i}
              style={{
                height: Math.max(5, Math.min(100, v * 100)) + "%",
                opacity: encoded && i / bars.length > progress ? 0.54 : 1,
                animationDelay: -i * 0.08 + "s",
              }}
            />
          ))}
        </div>
        {encoded ? (
          <a
            href={playurl(encoded)}
            download="awaaz-take.wav"
            aria-label="Download WAV"
          >
            <Download />
          </a>
        ) : (
          <Volume2 />
        )}
      </div>
      {encoded ? (
        <>
          <audio
            ref={player}
            onPause={() => run(false)}
            src={playurl(encoded)}
            onTimeUpdate={(e) =>
              set(e.target.currentTime / e.target.duration || 0)
            }
            onEnded={() => {
              run(false);
              set(0);
            }}
          />
          <div className="line">
            <span>
              {metrics.pitch ? metrics.pitch + " Hz" : "Pitch unavailable"}
            </span>
            <span>{metrics.rms} dBFS</span>
            <span>{metrics.quiet}% quiet</span>
          </div>
        </>
      ) : (
        <span>
          Browser voice only. Generate speech to hear the selected Sarvam
          speaker.
        </span>
      )}
    </div>
  );
}
function verdict(r) {
  if (r.amountAlias) return "Amount in words";
  if (r.flag && r.wording) return "Numbers + wording";
  if (r.wording) return "Check wording";
  if (r.flag) return "Check numbers";
  return r.edits ? "Review edits" : "Text match";
}
function Score({ data: d }) {
  const r = compare(d.script, d.transcript);
  return (
    <>
      <div className="stats">
        {[
          [r.wer === null ? "—" : r.wer + "%", "Word error rate"],
          [r.edits, "Word edits"],
          [
            r.amountAlias
              ? "Equivalent"
              : r.flag
                ? "Review"
                : r.expected.length
                  ? "Match"
                  : "None",
            "Numbers",
          ],
        ].map(([a, b]) => (
          <div key={b}>
            <strong className={a === "Review" ? "orange" : ""}>{a}</strong>
            {b}
          </div>
        ))}
      </div>
      {r.wording && (
        <div className="warn">
          <TriangleAlert />
          <div>
            <b>Check status or negation by ear</b>
            <p>
              Script: {r.wording.before.join(" · ") || "no tracked term"} →
              Transcript: {r.wording.after.join(" · ") || "no tracked term"}
            </p>
            <p>
              Listen for a change in meaning. A paraphrase or transcription
              error can also trigger this check.
            </p>
          </div>
        </div>
      )}
      {r.amountAlias && (
        <div className="ok">
          <ShieldCheck />
          <div>
            <b>
              Same written value · ₹
              {Number(r.amountAlias).toLocaleString("en-IN")}
            </b>
            <p>
              Digits and words differ. The original word error rate is
              unchanged. Listen to confirm the audio.
            </p>
          </div>
        </div>
      )}
      {!r.amountAlias && (!r.wording || r.flag) && (
        <div className={r.flag || r.edits ? "warn" : "ok"}>
          {r.flag || r.edits ? <TriangleAlert /> : <ShieldCheck />}
          <div>
            <b>
              {r.flag
                ? "Check the numbers by ear"
                : r.edits
                  ? "Review wording differences"
                  : "Normalized words match"}
            </b>
            <p>
              {r.flag
                ? "Expected " +
                  (r.expected.join(" / ") || "no digits") +
                  " · Transcript " +
                  (r.heard.join(" / ") || "no digits") +
                  ". Verify the spoken value."
                : "Confirm pronunciation and delivery by listening."}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
const compact = (d) => {
  const { audio, ref, ...rest } = d;
  return {
    ...rest,
    language: langs[d.i][1],
    result: compare(d.script, d.transcript),
  };
};
function download(data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = "awaaz-review.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const nav = ["Voice lab", "Benchmarks", "History", "Demo library", "Releases"];
function App() {
  const [page, setPage] = state(
      ["#releases", "#evidence"].includes(location.hash)
        ? 4
        : location.hash === "#lab"
          ? 0
          : location.hash === "#benchmarks"
            ? 1
            : location.hash === "#history"
              ? 2
              : 3,
    ),
    [draft, put] = state(initial),
    [locked, lock] = state(readVoice),
    [persisted, stored] = state(true),
    [key, connect] = state(""),
    [modal, open] = state(""),
    [busy, wait] = state(""),
    [notice, msg] = state(""),
    [tab, mode] = state("Script"),
    [dest, target] = state("Hindi"),
    [hist, log] = state([]),
    [base, pin] = state(null),
    [list, rows] = state([]),
    [ids, choose] = state([0, 1, 2]),
    [cat, category] = state(0),
    [ref, reference] = state(null);
  const input = useRef(),
    mic = useRef(),
    cancel = useRef(false);
  const d = { ...draft, speaker: speakerFor(draft.i, locked) };
  function pickSpeaker(s) {
    lock(s);
    stored(rememberVoice(s));
  }
  function go(n) {
    setPage(n);
    history.replaceState(
      null,
      "",
      ["#lab", "#benchmarks", "#history", "#demos", "#releases"][n],
    );
    window.scrollTo(0, 0);
  }
  const [language, lang] = langs[d.i],
    live = !!key;
  const actual = (d.tone === "Plain" ? "" : "<" + d.tone + ">") + d.script;
  const patch = (change) => put((old) => ({ ...old, ...change }));
  function reset(i, c) {
    put(initial(i, c));
    mode("Script");
    msg("");
    reference(null);
    target(i ? "English" : "Hindi");
  }
  function change(s) {
    put({
      ...initial(d.i, d.c),
      tone: d.tone,
      speaker: d.speaker,
      script: s,
      origin: "Manual",
      transcript: "",
    });
    msg("");
  }
  async function work(label, fn) {
    if (busy) return;
    wait(label);
    msg("");
    try {
      await fn();
    } catch (e) {
      msg(e.message);
    } finally {
      wait("");
    }
  }
  async function api(action, body) {
    const start = performance.now();
    const res = await fetch("/api/" + action, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-lab-key": key },
      body: JSON.stringify(body),
    });
    const value = await res.json();
    if (!res.ok) throw Error(value.error || "Request failed");
    return { ...value, ms: Math.round(performance.now() - start) };
  }
  function request(label, fn) {
    if (!key) {
      open("Connect Sarvam");
      return;
    }
    work(label, fn);
  }
  async function load(blob) {
    if (!blob || blob.size > 10000000) throw Error("Choose audio under 10 MB.");
    const audio = await wav(blob),
      metrics = await measure(audio);
    if (metrics.quiet === 100)
      throw Error("Clip too quiet. Check your microphone.");
    reference({ audio, metrics });
    put({
      ...initial(d.i, d.c),
      script: d.script,
      origin: "Recording",
      transcript: "",
      audio,
      metrics,
    });
  }
  async function record() {
    if (mic.current?.state === "recording") {
      mic.current.stop();
      return;
    }
    wait("Opening microphone");
    msg("");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream),
        parts = [];
      mic.current = rec;
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = async () => {
        clearTimeout(timer);
        stream.getTracks().forEach((t) => t.stop());
        wait("Reading audio");
        try {
          await load(new Blob(parts, { type: rec.mimeType }));
        } catch (e) {
          msg(e.message);
        } finally {
          wait("");
        }
      };
      rec.start();
      wait("Recording");
      const timer = setTimeout(() => {
        if (rec.state === "recording") rec.stop();
      }, 29000);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      msg("Enable microphone permission or upload a short clip.");
      wait("");
    }
  }
  function save() {
    const a = { ...compact(d), time: new Date().toISOString() };
    log([a, ...hist].slice(0, 100));
    msg("Review saved to this tab’s history.");
  }
  async function generate(item) {
    const text =
      (item.tone === "Plain" ? "" : "<" + item.tone + ">") + item.script;
    const r = await api("voice", {
      text,
      lang: langs[item.i][1],
      speaker: item.speaker,
    });
    return {
      ...item,
      origin: "Sarvam TTS",
      audio: r.audio,
      metrics: await measure(r.audio),
      generation: {
        id: r.id,
        ms: r.ms,
        warnings: r.warnings,
        tone: item.tone,
        speaker: item.speaker,
        script: text,
      },
      transcript: "",
      analysis: null,
      stt: null,
      review: "Unreviewed",
      note: "",
    };
  }
  async function runBatch(remote) {
    const data = [];
    cancel.current = false;
    rows([]);
    for (const i of ids) {
      if (cancel.current) break;
      let item = { ...initial(i, cat), speaker: speakerFor(i, locked) };
      try {
        if (remote) {
          wait("Testing " + langs[i][0]);
          item = await generate(item);
          if (cancel.current) break;
          const stt = await api("listen", {
            audio: item.audio,
            lang: langs[i][1],
          });
          item = { ...item, transcript: stt.transcript, stt };
        } else if (i % 2 === 0) item.transcript = item.script;
        data.push(item);
      } catch (e) {
        data.push({
          ...item,
          origin: "Incomplete",
          error: e.message,
          transcript: "",
        });
        rows([...data]);
        throw e;
      }
      rows([...data]);
    }
  }
  return (
    <>
      <header>
        <div className="wrap line">
          <div className="logo">
            <span>
              <AudioLines size={25} strokeWidth={2.4} />
            </span>
            AwaazLab
          </div>
          <nav>
            {[3, 4, 0, 1, 2].map((i) => {
              const name = nav[i];
              const Icon = [
                SlidersHorizontal,
                FlaskConical,
                History,
                AudioLines,
                Check,
              ][i];
              return (
                <button
                  key={i}
                  disabled={!!busy}
                  className={i === page ? "on" : ""}
                  onClick={() => {
                    go(i);

                    msg("");
                  }}
                >
                  <Icon />
                  {name}
                </button>
              );
            })}
          </nav>
          <button
            className="connect"
            disabled={!!busy}
            onClick={() => open("Connect Sarvam")}
          >
            {live ? <Check /> : <KeyRound />}
            {live ? "Key added" : "Connect Sarvam"}
          </button>
        </div>
      </header>
      <main className="wrap">
        {page !== 3 && (
          <div className="line heading">
            <div>
              <h1>
                {
                  [
                    "Voice lab",
                    "Bharat benchmarks",
                    "Session history",
                    "Demo library",
                    "Release checks",
                  ][page]
                }
              </h1>
              <p>
                {
                  [
                    "Test how accurately a voice delivers your script across Indian languages.",
                    "Run one scenario across languages and inspect individual discrepancies.",
                    "Saved reviews stay in this tab until you refresh. Export them to keep a copy.",
                    "Blind listening tests with saved Sarvam audio. No key needed to replay published pairs.",
                    "Catch changes in payments and codes before customers hear them.",
                  ][page]
                }
              </p>
            </div>
            {page === 0 ? (
              <a
                href="#demos"
                onClick={(e) => {
                  e.preventDefault();
                  if (!busy) {
                    go(3);
                    history.replaceState(null, "", "#demos");
                    msg("");
                  }
                }}
              >
                <AudioLines />
                Try a blind test · no key
              </a>
            ) : null}
            <button className="flat" onClick={() => open("Testing guide")}>
              <BookOpen />
              Testing guide
            </button>
          </div>
        )}
        {(notice || busy) && (
          <div className="notice" role="status">
            {busy ? busy + "…" : notice}
            {busy?.startsWith("Testing") ? (
              <button onClick={() => (cancel.current = true)}>
                Stop after request
              </button>
            ) : busy === "Recording" ? (
              <button onClick={record}>
                <Square />
                Stop
              </button>
            ) : (
              !busy && (
                <button aria-label="Dismiss" onClick={() => msg("")}>
                  <X />
                </button>
              )
            )}
          </div>
        )}
        <fieldset disabled={!!busy}>
          {page === 4 ? (
            <Release api={api} request={request} work={work} />
          ) : page === 3 ? (
            <Studio
              enterLab={() => go(0)}
              secret={key}
              request={request}
              work={work}
              download={download}
              inspect={async (o) => {
                const metrics = await measure(o.audio);
                put({
                  ...initial(o.i),
                  script: o.script,
                  transcript: o.transcript,
                  audio: o.audio,
                  metrics,
                  origin: "Published demo",
                  generation: {
                    speaker: o.speaker,
                    ms: o.ttsMs,
                    script: o.script,
                    tone: "Plain",
                    warnings: [],
                  },
                  stt: {
                    ms: o.sttMs,
                    transcript: o.transcript,
                    words: o.words,
                    created: o.created,
                  },
                });
                reference(null);
                pin(null);
                mode("Script");
                target(o.i ? "English" : "Hindi");
                go(0);

                window.scrollTo(0, 0);
              }}
            />
          ) : page === 0 ? (
            <>
              <div className="cols">
                <section>
                  <div className="line">
                    <h2>
                      <FileText />
                      Test input
                    </h2>
                    <button className="flat" onClick={() => reset(d.i, 0)}>
                      <RotateCcw />
                      Reset script
                    </button>
                  </div>
                  <div className="tabs">
                    {["Script", "Record", "Upload"].map((name, i) => {
                      const Icon = [FileText, Mic, Upload][i];
                      return (
                        <button
                          key={name}
                          className={tab === name ? "sel" : ""}
                          onClick={() => mode(name)}
                        >
                          <Icon />
                          {name}
                        </button>
                      );
                    })}
                  </div>
                  <div className="duo">
                    {select(
                      language,
                      langs.map((x) => x[0]),
                      (v) =>
                        reset(
                          langs.findIndex((x) => x[0] === v),
                          d.c,
                        ),
                      "Language",
                    )}
                    {select(
                      categories[d.c],
                      categories,
                      (v) => reset(d.i, categories.indexOf(v)),
                      "Scenario",
                    )}
                  </div>
                  {tab !== "Script" && (
                    <div className="drop">
                      {tab === "Record" ? (
                        <button onClick={record}>
                          <Mic />
                          Record up to 29s
                        </button>
                      ) : (
                        <>
                          <input
                            type="file"
                            hidden
                            ref={input}
                            accept="audio/*"
                            onChange={(e) => {
                              let f = e.target.files[0];
                              e.target.value = "";
                              if (f) work("Reading audio", () => load(f));
                            }}
                          />
                          <button onClick={() => input.current.click()}>
                            <Upload />
                            Choose audio
                          </button>
                        </>
                      )}
                      <p>
                        Use consented audio up to 30s. Enter its reference
                        script below. Transcription sends the clip to Sarvam.
                      </p>
                    </div>
                  )}
                  <div className="line">
                    <label htmlFor="script">Reference script</label>
                    <button
                      className="flat"
                      onClick={() => open("Translate script")}
                    >
                      <Languages />
                      Translate
                    </button>
                  </div>
                  <div className="editor">
                    <textarea
                      id="script"
                      value={d.script}
                      maxLength={500}
                      onChange={(e) => {
                        if (d.origin === "Recording")
                          patch({ script: e.target.value, analysis: null });
                        else change(e.target.value);
                      }}
                    />
                    <span>{[...actual].length} / 500</span>
                  </div>
                  {d.i < 3 && tab === "Script" && (
                    <details className="tools">
                      <summary>Try a stress case</summary>
                      <p>
                        Replace this script and clear its take. The voice and
                        delivery stay selected.
                      </p>
                      <div className="chips">
                        {stress.map((r) => (
                          <button
                            key={r[0]}
                            onClick={() => {
                              change(r[1 + d.i]);
                              reference(null);
                              pin(null);
                            }}
                          >
                            {r[0]}
                          </button>
                        ))}
                      </div>
                    </details>
                  )}
                  <Notice
                    key={lang}
                    lang={lang}
                    api={api}
                    request={request}
                    apply={(s) => {
                      change(s);
                      reference(null);
                      pin(null);
                      msg(
                        "Notice loaded. Check the script before generating speech.",
                      );
                    }}
                  />
                  <Tools d={d} lang={lang} api={api} request={request} />
                  <Audit
                    key={JSON.stringify([
                      lang,
                      d.script,
                      d.transcript,
                      d.origin,
                      d.generation?.id,
                    ])}
                    d={d}
                    lang={lang}
                    api={api}
                    request={request}
                    download={download}
                  />
                  <div className="duo settings">
                    {select(
                      d.tone,
                      tones,
                      (v) => patch({ tone: v }),
                      "Delivery",
                    )}
                    <label>
                      Speaker ID
                      <input
                        aria-label="Speaker ID"
                        list="voice-list"
                        value={d.speaker}
                        maxLength={80}
                        autoComplete="off"
                        spellCheck={false}
                        onChange={(e) => pickSpeaker(e.target.value.trim())}
                      />
                      <datalist id="voice-list">
                        {voices.map((v) => (
                          <option key={v} value={v} />
                        ))}
                      </datalist>
                    </label>
                  </div>
                  <div className="voiceChoice">
                    <div className="line">
                      <b>
                        {locked === null
                          ? "Language preset"
                          : "Pinned for new takes"}
                      </b>
                      <button
                        className="flat"
                        onClick={() =>
                          pickSpeaker(locked === null ? d.speaker : null)
                        }
                      >
                        {locked === null
                          ? "Pin speaker"
                          : "Use language preset"}
                      </button>
                    </div>
                    <select
                      aria-label="Choose a speaker"
                      value={voices.includes(d.speaker) ? d.speaker : ""}
                      onChange={(e) => pickSpeaker(e.target.value)}
                    >
                      <option value="">Custom ID · enter above</option>
                      {voices.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <p className="helper">
                      {!validVoice(d.speaker)
                        ? "Enter a valid ID with lowercase letters, digits or underscores."
                        : locked === null
                          ? "The preset follows the language. Pin it to keep this ID across languages."
                          : (persisted
                              ? "Saved on this device. "
                              : "Saved in this tab only. ") +
                            "Applies to new takes and live batches until you unpin it."}{" "}
                      {validVoice(d.speaker) &&
                      !d.speaker.includes("_" + lang.slice(0, 2) + "_")
                        ? "Check that this voice supports " +
                          language +
                          " before using credits."
                        : ""}
                    </p>
                    {d.generation && (
                      <p className="helper">
                        Recorded with {d.generation.speaker} ·{" "}
                        {d.generation.tone}. Generate again to hear new
                        settings.
                      </p>
                    )}
                  </div>
                  <button
                    className="flat"
                    disabled={!strip(d.script)}
                    onClick={() =>
                      request("Planning delivery", async () =>
                        patch({
                          plan: await api("plan", { text: d.script, lang }),
                        }),
                      )
                    }
                  >
                    <Sparkles />
                    Suggest delivery with 105B
                  </button>
                  {d.plan && (
                    <div className="tip">
                      {d.plan.note}{" "}
                      {tones.includes(d.plan.tone) && (
                        <button onClick={() => patch({ tone: d.plan.tone })}>
                          Use {d.plan.tone}
                        </button>
                      )}
                    </div>
                  )}
                  <button
                    className="primary wide"
                    disabled={
                      !strip(d.script) ||
                      !validVoice(d.speaker) ||
                      [...actual].length > 500
                    }
                    onClick={() =>
                      request("Generating speech", async () =>
                        put(await generate(d)),
                      )
                    }
                  >
                    <AudioLines />
                    Generate speech
                  </button>
                  <p className="fine">Uses your Sarvam key · 1 TTS request</p>
                </section>
                <section>
                  <div className="line">
                    <h2>
                      <ScanLine />
                      Voice review
                    </h2>
                    <span className="chip">
                      {d.origin === "Example" ? "Sample case" : d.origin}
                    </span>
                  </div>
                  <Player
                    encoded={d.audio}
                    metrics={d.metrics}
                    script={d.script}
                    lang={lang}
                    label={d.audio ? d.origin : device}
                  />
                  {d.audio && (
                    <Segments
                      audio={d.audio}
                      transcript={d.transcript}
                      words={d.stt?.words}
                      created={d.stt?.created}
                      script={d.script}
                    />
                  )}
                  {ref && ref.audio !== d.audio && (
                    <details>
                      <summary>Listen to your recording</summary>
                      <Player
                        encoded={ref.audio}
                        metrics={ref.metrics}
                        label="Human reference"
                      />
                    </details>
                  )}
                  {d.audio && (
                    <Noise
                      key={JSON.stringify([
                        d.script,
                        d.audio.length,
                        d.audio.slice(-140),
                        d.generation?.id,
                        d.i,
                      ])}
                      item={d}
                      request={request}
                      work={work}
                      api={api}
                      lang={lang}
                      download={download}
                    />
                  )}
                  {d.generation && (
                    <p className="helper">
                      {d.generation.speaker} · {d.generation.tone} ·{" "}
                      {d.generation.ms} ms{" "}
                      {d.generation.warnings
                        .map((w) =>
                          typeof w === "string" ? w : JSON.stringify(w),
                        )
                        .join(" ")}
                    </p>
                  )}
                  <div className="line">
                    <label htmlFor="heard">
                      {d.origin === "Example"
                        ? "Example transcript"
                        : "Transcript"}
                    </label>
                    {d.audio && (
                      <button
                        className="flat"
                        onClick={() =>
                          request("Transcribing", async () => {
                            const stt = await api("listen", {
                              audio: d.audio,
                              lang,
                            });
                            patch({
                              stt,
                              transcript: stt.transcript,
                              analysis: null,
                            });
                          })
                        }
                      >
                        Transcribe · 1 call
                      </button>
                    )}
                  </div>
                  <textarea
                    id="heard"
                    rows="2"
                    maxLength={1500}
                    placeholder="Enter what you heard or transcribe an audio clip"
                    value={d.transcript}
                    onChange={(e) =>
                      patch({
                        transcript: e.target.value,
                        analysis: null,
                        stt: null,
                        origin: d.origin === "Example" ? "Manual" : d.origin,
                      })
                    }
                  />
                  {d.transcript.trim() && strip(d.script) ? (
                    <>
                      <Score data={d} />
                      <button
                        className="flat"
                        onClick={() =>
                          request("Investigating", async () =>
                            patch({
                              analysis: await api("investigate", {
                                text: d.script,
                                transcript: d.transcript,
                                lang,
                              }),
                            }),
                          )
                        }
                      >
                        <Sparkles />
                        Investigate with 105B
                      </button>
                      {d.analysis && (
                        <div className="tip">
                          <b>Text-based hypothesis</b>
                          <p>{d.analysis.note}</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="tip">
                      Enter both texts for a local comparison. Check the spoken
                      value before assigning a cause.
                    </p>
                  )}
                  {d.origin === "Example" && (
                    <p className="helper">
                      Sample transcript. Edit the text to see how the checks
                      respond.
                    </p>
                  )}
                </section>
              </div>
              <Retest
                key={JSON.stringify([d.i, d.script, d.tone, d.speaker])}
                item={d}
                api={api}
                request={request}
                download={download}
              />
              <section className="review">
                <div className="line">
                  <h2>
                    <ClipboardCheck />
                    Listening notes
                  </h2>
                  <button className="flat" onClick={() => pin(base ? null : d)}>
                    <ArrowLeftRight />
                    {base ? "Clear baseline" : "Pin as baseline"}
                  </button>
                </div>
                {base && (
                  <div className="tip">
                    <b>
                      Baseline · {langs[base.i][0]} · {base.tone}
                    </b>
                    <p>{base.script}</p>
                    <p>Transcript: {base.transcript || "Pending"}</p>
                    <Player
                      encoded={base.audio}
                      metrics={base.metrics}
                      script={base.script}
                      lang={langs[base.i][1]}
                      label={base.audio ? base.origin : device}
                    />
                  </div>
                )}
                {d.script.match(/₹(?:1,500|१,५००)(?![0-9०-९]|[.,][0-9०-९])/) &&
                  d.i < 3 && (
                    <div className="tip">
                      Compare digits against words. Keeps the current take as
                      your baseline.
                      <br />
                      <button
                        onClick={() => {
                          pin(d);
                          change(
                            d.script.replace(
                              /₹(?:1,500|१,५००)(?![0-9०-९]|[.,][0-9०-९])/,
                              [
                                "one thousand five hundred rupees",
                                "एक हज़ार पाँच सौ रुपये",
                                "पंधराशे रुपये",
                              ][d.i],
                            ),
                          );
                          mode("Script");
                          window.scrollTo(0, 0);
                        }}
                      >
                        Try amount in words
                      </button>
                    </div>
                  )}
                <div className="notes">
                  {select(
                    d.review,
                    [
                      "Unreviewed",
                      "Confirmed correct",
                      "Speech mismatch",
                      "Transcript mismatch",
                      "Uncertain",
                    ],
                    (v) => patch({ review: v }),
                    "Verdict",
                  )}
                  <label>
                    Reviewer notes
                    <input
                      placeholder="What did you hear?"
                      value={d.note}
                      onChange={(e) => patch({ note: e.target.value })}
                    />
                  </label>
                  <button
                    disabled={!d.transcript || !strip(d.script)}
                    onClick={save}
                  >
                    Save review
                  </button>
                  <button
                    disabled={!d.transcript || !strip(d.script)}
                    onClick={() =>
                      download({
                        take: compact(d),
                        baseline: base && compact(base),
                      })
                    }
                  >
                    <Download />
                    Export JSON
                  </button>
                </div>
              </section>
            </>
          ) : page === 1 ? (
            <section>
              <h2>
                <FlaskConical />
                Set up a test
              </h2>
              <p className="voiceChoice">
                {locked === null
                  ? "Live runs use the voice preset for each language."
                  : "Pinned speaker for every live test: " +
                    (locked || "enter a valid ID in Voice lab")}
              </p>
              <Batch download={download} />
              <p>
                Sample mode uses seeded transcripts and costs no credits. Live
                mode generates and transcribes each clip in sequence. Inspect
                each result by ear.
              </p>
              {select(
                categories[cat],
                categories,
                (v) => {
                  category(categories.indexOf(v));
                  rows([]);
                },
                "Scenario",
              )}
              <div className="chips">
                {langs.map(([l], i) => (
                  <button
                    key={i}
                    aria-pressed={ids.includes(i)}
                    onClick={() => {
                      rows([]);
                      choose(
                        ids.includes(i)
                          ? ids.filter((id) => id !== i)
                          : ids.concat(i),
                      );
                    }}
                  >
                    {ids.includes(i) ? <Check /> : <Plus />}
                    {l}
                  </button>
                ))}
              </div>
              <div className="actions">
                <button
                  className="primary"
                  disabled={!ids.length}
                  onClick={() => work("Comparing", () => runBatch(false))}
                >
                  Run sample suite
                </button>
                <button
                  disabled={
                    !ids.length || (locked !== null && !validVoice(locked))
                  }
                  onClick={() =>
                    key
                      ? open("Confirm live benchmark")
                      : open("Connect Sarvam")
                  }
                >
                  Run live · {ids.length * 2} calls
                </button>
              </div>
              {list.length > 0 && (
                <>
                  <h3>
                    {list.filter((x) => !x.error).length} completed ·{" "}
                    {
                      list.filter(
                        (x) => !x.error && compare(x.script, x.transcript).flag,
                      ).length
                    }{" "}
                    number flags ·{" "}
                    {
                      list.filter(
                        (x) =>
                          !x.error && compare(x.script, x.transcript).wording,
                      ).length
                    }{" "}
                    wording flags
                  </h3>
                  {list.map((a, i) => (
                    <button
                      className="entry"
                      key={i}
                      onClick={() => {
                        if (a.error) {
                          msg(a.error);
                          return;
                        }
                        put(a);
                        reference(null);
                        go(0);
                        mode("Script");
                        target(a.i ? "English" : "Hindi");
                        msg(a.error || "");
                      }}
                    >
                      <b>{langs[a.i][0]}</b>
                      <span>{a.script}</span>
                      <span>
                        {a.error
                          ? "Incomplete"
                          : verdict(compare(a.script, a.transcript))}
                      </span>
                      <ChevronRight />
                    </button>
                  ))}
                  <button
                    onClick={() =>
                      download(
                        list.map((x) =>
                          x.error
                            ? { language: langs[x.i][1], error: x.error }
                            : compact(x),
                        ),
                      )
                    }
                  >
                    <Download />
                    Export suite
                  </button>
                </>
              )}
            </section>
          ) : (
            <section>
              <div className="line">
                <h2>
                  <History />
                  Saved reviews ({hist.length})
                </h2>
                {!!hist.length && (
                  <button onClick={() => download(hist)}>
                    <Download />
                    Export all
                  </button>
                )}
              </div>
              {!hist.length ? (
                <>
                  <p>
                    Review a test in the voice lab and select Save review to
                    keep its text, metrics and findings here. Audio is excluded.
                  </p>
                  <button onClick={() => go(0)}>Open voice lab</button>
                </>
              ) : (
                hist.map((h, i) => (
                  <details key={h.time}>
                    <summary>
                      {langs[h.i][0]} · {h.review} ·{" "}
                      {new Date(h.time).toLocaleTimeString()}
                    </summary>
                    <p>{h.script}</p>
                    <p>{h.transcript}</p>
                    <Score data={h} />
                    <p>{h.note}</p>
                    <button onClick={() => log(hist.filter((_, j) => i !== j))}>
                      <Trash2 />
                      Remove
                    </button>
                  </details>
                ))
              )}
            </section>
          )}
        </fieldset>
        <footer className="line">
          <span>
            <LockKeyhole />
            Session only · Export before refreshing
          </span>
          <a
            href="https://github.com/Divya02-coder/AwaazLab"
            target="_blank"
            rel="noreferrer"
          >
            GitHub · Source code
          </a>
        </footer>
      </main>
      {modal && (
        <div className="overlay" onClick={() => open("")}>
          <section
            role="dialog"
            aria-label={modal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="line">
              <h2>{modal}</h2>
              <button aria-label="Close" onClick={() => open("")}>
                <X />
              </button>
            </div>
            {modal === "Connect Sarvam" ? (
              <>
                <p>
                  Live generation, recognition, translation and 105B use your
                  own Sarvam credits. Model access varies. Use a limited key and
                  consented data only.
                </p>
                <p>
                  The key stays in this tab’s memory and passes through the site
                  server to Sarvam for each request. The app does not save it.
                  Connect only if you trust this site.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const k = e.target.elements.token.value.trim();
                    if (k) {
                      connect(k);
                      open("");
                      msg(
                        "Key added. Access is checked on your first live request.",
                      );
                    }
                  }}
                >
                  <label>
                    API subscription key
                    <input
                      autoFocus
                      name="token"
                      type="password"
                      required
                      autoComplete="off"
                    />
                  </label>
                  <button className="primary">Use for this session</button>
                </form>
                {live && (
                  <button
                    onClick={() => {
                      connect("");
                      open("");
                      msg("Key removed.");
                    }}
                  >
                    Disconnect
                  </button>
                )}
              </>
            ) : modal === "Testing guide" ? (
              <>
                <h3>Start without a key</h3>
                <p>
                  Try changing 15,000 to 1,500 in the example transcript. The
                  number flag should clear. Play reads the script with the
                  device voice if available. Its graphic is illustrative.
                  Uploaded and generated clips use measured peaks.
                </p>
                <p>
                  Record or upload audio, type what you hear, then save a
                  review. Pin a baseline before changing the script for a second
                  take. Benchmarks runs the same check across languages.
                </p>
                <h3>What the checks mean</h3>
                <p>
                  Word error rate counts substitutions, insertions and deletions
                  relative to reference words. We normalize digits, case and
                  punctuation. Digit checks preserve leading zeros and decimals.
                  Number words can trigger false alarms.
                </p>
                <p>
                  Pitch, level and quiet frames are estimates, not emotion
                  labels. Listen before attributing a discrepancy. Only live
                  actions use Sarvam. Browser speech may use your device
                  provider.
                </p>
              </>
            ) : modal === "Translate script" ? (
              <>
                <p>
                  Send the current script to Sarvam Translate. Check numbers and
                  names after translation. The translated script replaces this
                  case.
                </p>
                {select(
                  dest,
                  langs.map((x) => x[0]).filter((x) => x !== language),
                  target,
                  "Translate to",
                )}
                <button
                  disabled={!strip(d.script)}
                  onClick={() => {
                    open("");
                    request("Translating", async () => {
                      const i = langs.findIndex((x) => x[0] === dest),
                        tr = await api("translate", {
                          source: lang,
                          lang: langs[i][1],
                          text: strip(d.script),
                        });
                      reset(i, d.c);
                      put({
                        ...initial(i, d.c),
                        origin: "Translation",
                        translation: { ...tr, source: d.script },
                        script: tr.text,
                        transcript: "",
                      });
                      msg(
                        compare(d.script, tr.text).flag
                          ? "Review numbers in translation."
                          : "Review translation before generating.",
                      );
                    });
                  }}
                >
                  Translate · 1 call
                </button>
              </>
            ) : (
              <>
                <p>
                  {ids.map((i) => (
                    <span style={{ display: "block" }} key={i}>
                      {langs[i][0]} · {speakerFor(i, locked)}
                    </span>
                  ))}
                  Send {ids.length} synthetic scripts and the resulting clips to
                  Sarvam. Up to {ids.length * 2} billable calls. The run stops
                  on an error. No automatic retries.
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    open("");
                    work("Testing", () => runBatch(true));
                  }}
                >
                  Confirm and run
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
