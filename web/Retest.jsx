import { validVoice } from "./voices.js";
import React, { useState } from "react";
import { compare } from "./data.js";
import { rewrite } from "./amounts.js";
import { outcome, runTrial, mix } from "./trials.js";
import { wav } from "./audio.js";

const clean = ({ audio, ...rest }) => rest;
const settings = {
  tts: "Sarvam’s latest TTS model",
  stt: "Saaras v4",
  mode: "codemix",
  rate: 16000,
};
export function Findings({ clips, download }) {
  const rows = Object.values(clips)
    .sort((a, b) => a.code.localeCompare(b.code))
    .map((c) => ({
      ...clean(c),
      currentCheck: compare(c.script, c.transcript),
    }));
  const raw = rows.filter((r) => r.currentCheck.digitFlag).length,
    aliases = rows.filter((r) => r.currentCheck.amountAlias).length,
    remaining = rows.filter((r) => r.currentCheck.flag).length;
  const method =
    "One clip per script. The first check compares digit sequences. The second also recognizes selected rupee phrases when the surrounding text matches. Neither check certifies pronunciation.";
  return (
    <div className="findings">
      <h2>What the transcripts show</h2>
      <p>
        All {rows.length} published clips · {raw} digit flags · {aliases}{" "}
        equivalent amounts in words · {remaining} unresolved number flags
      </p>
      <div className="scrollTable">
        <table>
          <thead>
            <tr>
              <th>Language</th>
              <th>Input</th>
              <th>Word error</th>
              <th>Amount check</th>
              <th>TTS time</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.code}>
                <td>{r.name}</td>
                <td>{r.variant ? "1500" : "1,500"}</td>
                <td>{r.currentCheck.wer}%</td>
                <td>
                  {r.currentCheck.amountAlias
                    ? "Same value in words"
                    : r.currentCheck.flag
                      ? "Review"
                      : "Digits match"}
                </td>
                <td>{r.ttsMs} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>{method}</p>
      <button
        onClick={() => download({ method, raw, aliases, remaining, rows })}
      >
        Export all findings
      </button>
    </div>
  );
}
export function Retest({ item, api, request, download }) {
  const [rows, set] = useState([]),
    [verdict, vote] = useState("Unreviewed"),
    [note, write] = useState("");
  const [mode, switchMode] = useState(false),
    [other, pick] = useState("");
  const alt = rewrite(item.script, item.i);
  if (!alt) return null;
  const done = !!rows[1]?.againstOriginal;
  return (
    <section className="review retest">
      <div className="line">
        <h2>Retest this amount</h2>
        <div className="chips">
          {["Digits vs words", "Compare speakers"].map((name, k) => (
            <button
              key={name}
              aria-pressed={mode === !!k}
              onClick={() => {
                if (mode !== !!k) {
                  set([]);
                  switchMode(!!k);
                }
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {mode ? (
        <>
          <p>
            Keep language, text and delivery fixed. Choose a second speaker that
            supports this language. This test leaves your pinned ID unchanged.
          </p>
          <label>
            Second speaker ID
            <input
              value={other}
              list="voice-list"
              maxLength={80}
              onChange={(e) => {
                set([]);
                pick(e.target.value.trim());
              }}
            />
          </label>
          {other === item.speaker && <p>Choose a different ID for take B.</p>}
        </>
      ) : (
        <p>
          Generate two fresh takes with the same speaker and delivery. Saaras
          transcribes both. The original amount stays the reference.
        </p>
      )}
      <div className="cols">
        <article>
          <b>A · {item.speaker}</b>
          <p>{item.script}</p>
        </article>
        <article>
          <b>B · {mode ? other || "Choose a speaker" : item.speaker}</b>
          <p>{mode ? item.script : alt}</p>
        </article>
      </div>
      <button
        className="primary"
        disabled={
          !validVoice(item.speaker) ||
          (mode && (!validVoice(other) || other === item.speaker)) ||
          Math.max(
            Array.from(item.script).length,
            Array.from(mode ? item.script : alt).length,
          ) +
            (item.tone === "Plain" ? 0 : item.tone.length + 2) >
            500
        }
        onClick={() =>
          request("Running paired retest", async () => {
            set([]);
            vote("Unreviewed");
            write("");
            await runTrial(
              item,
              mode ? item.script : alt,
              api,
              set,
              mode ? other : null,
            );
          })
        }
      >
        Run automatic retest · 4 calls
      </button>
      {rows.length > 0 && (
        <>
          <div className="cols">
            {rows.map((r, k) => (
              <article key={r.created}>
                <b>
                  Take {k ? "B" : "A"} · {r.ttsMs} ms synthesis
                </b>
                <audio
                  controls
                  src={"data:audio/wav;base64," + r.audio}
                  onPlay={(e) =>
                    document.querySelectorAll(".retest audio").forEach((a) => {
                      if (a !== e.target) a.pause();
                    })
                  }
                />
                <p>{r.transcript || "Awaiting transcript"}</p>
                {r.result && (
                  <p>
                    {r.result.wer}% word error vs own input ·{" "}
                    {r.againstOriginal.flag
                      ? "Check amount"
                      : r.againstOriginal.amountAlias
                        ? "Same amount in words"
                        : "Digits match original"}
                    {r.againstOriginal.wording ? " · Check wording" : ""}
                  </p>
                )}
              </article>
            ))}
          </div>
          <p role="status">{outcome(rows)}</p>
          {done && (
            <>
              <label>
                After listening, which take preserves the intended amount?
                <select value={verdict} onChange={(e) => vote(e.target.value)}>
                  {[
                    "Unreviewed",
                    "Both",
                    "A only",
                    "B only",
                    "Neither",
                    "Unclear",
                  ].map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
              <label>
                Listening note
                <textarea
                  value={note}
                  onChange={(e) => write(e.target.value)}
                  placeholder="What did you hear? Include a timestamp if useful."
                />
              </label>
            </>
          )}
          <button
            onClick={() =>
              download({
                settings,
                original: item.script,
                change: mode ? "Speaker only" : "Amount written in words",
                summary: outcome(rows),
                listenerVerdict: verdict,
                note,
                takes: rows.map(clean),
              })
            }
          >
            Export retest report
          </button>
        </>
      )}
    </section>
  );
}
export function Noise({ item, request, work, api, lang, download }) {
  const [level, change] = useState(10),
    [audio, save] = useState(""),
    [checks, set] = useState([]);
  async function preview() {
    const ctx = new AudioContext();
    try {
      const b = await ctx.decodeAudioData(
        Uint8Array.from(atob(item.audio), (c) => c.charCodeAt(0)).buffer,
      );
      if (b.duration > 30) throw Error("Use a clip up to 30 seconds.");
      const x = mix(b.getChannelData(0), level);
      save(await wav(null, { samples: x, rate: b.sampleRate }));
    } finally {
      await ctx.close();
    }
  }
  return (
    <details className="tools">
      <summary>Test background noise</summary>
      <p>
        Mix repeatable white noise into the current recording locally. Lower
        signal-to-noise ratios sound noisier. This tests recognition under
        noise.
      </p>
      <select
        aria-label="Signal-to-noise ratio"
        value={level}
        onChange={(e) => {
          change(Number(e.target.value));
          save("");
          set([]);
        }}
      >
        {[20, 10, 5].map((x) => (
          <option key={x} value={x}>
            {x} dB
          </option>
        ))}
      </select>
      <button onClick={() => work("Mixing locally", preview)}>
        Preview noise · free
      </button>
      {audio && (
        <>
          <audio controls src={"data:audio/wav;base64," + audio} />
          <button
            disabled={!item.script.trim()}
            onClick={() =>
              request("Transcribing clean and noisy takes", async () => {
                set([]);
                const results = [];
                for (const clip of [item.audio, audio]) {
                  const r = await api("listen", { audio: clip, lang });
                  if (!r.transcript?.trim())
                    throw Error("No transcript returned.");
                  results.push({
                    ...r,
                    condition: results.length ? "Noisy" : "Clean",
                    check: compare(item.script, r.transcript),
                  });
                  set([...results]);
                }
              })
            }
          >
            Compare transcripts · 2 calls
          </button>
          {checks.map((c) => (
            <p key={c.condition}>
              <b>
                {c.condition} · {c.check.wer}% word error
              </b>{" "}
              · {c.transcript}
            </p>
          ))}
          {checks.length === 2 && (
            <button
              onClick={() =>
                download({
                  reference: item.script,
                  lang,
                  noise: "white",
                  seed: 137,
                  targetSnrDb: level,
                  checks,
                })
              }
            >
              Export noise test
            </button>
          )}
        </>
      )}
    </details>
  );
}
import { batch } from "./batch.js";
export function Batch({ download }) {
  const [rows, set] = useState([]),
    [err, error] = useState("");
  const alerts = rows.filter((x) => x.result.flag || x.result.wording);
  return (
    <details className="tools">
      <summary>Check your own CSV · free</summary>
      <p>
        Compare up to 100 script and transcript pairs in this browser. Use two
        columns, up to 500 characters per cell. Quote values containing commas.
      </p>
      <a
        download="awaazlab-template.csv"
        href={
          "data:text/csv;charset=utf-8," +
          encodeURIComponent(
            'script,transcript\n"Pay ₹1,500","Pay ₹15,000"\n"Payment successful","Payment failed"\n',
          )
        }
      >
        Download CSV template
      </a>
      <input
        type="file"
        aria-label="Review CSV"
        accept=".csv,text/csv"
        onChange={async (e) => {
          const file = e.target.files[0];
          e.target.value = "";
          set([]);
          error("");
          if (!file) return;
          try {
            if (file.size > 250000) throw Error("Use a CSV under 250 KB.");
            set(batch(await file.text()));
          } catch (e) {
            error(e.message);
          }
        }}
      />
      {err && <p role="alert">{err}</p>}
      {rows.length > 0 && (
        <>
          <h3>
            {rows.length} rows · {alerts.length} with number or wording flags
          </h3>
          <p>
            Other word edits are included in the report. No audio was evaluated.
          </p>
          <button
            onClick={() => download({ source: "Local CSV · text only", rows })}
          >
            Export CSV review as JSON
          </button>
          {alerts.map(({ row, script, transcript, result }) => (
            <details key={row}>
              <summary>
                Row {row} ·{" "}
                {[result.flag && "Numbers", result.wording && "Wording"]
                  .filter(Boolean)
                  .join(" + ")}
              </summary>
              <p>{script}</p>
              <p>{transcript}</p>
            </details>
          ))}
        </>
      )}
    </details>
  );
}
