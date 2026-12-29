import { controls } from "./controls.js";
import { segmentPanel } from "./Segments.jsx";
import React, { useState, useEffect } from "react";
import { get } from "./Studio.jsx";
import { demos } from "./cases.js";
import { inspectText } from "./release.js";
import { compare } from "./data.js";

const Segments = segmentPanel(React);
function test(clip) {
  const { script, transcript, code } = clip;
  const raw = compare(script, transcript),
    result = inspectText(script, transcript);
  const trials = controls(script);
  return {
    code,
    rawDigitAlert: raw.digitFlag,
    wordError: raw.wer,
    actual: result,
    synthetic: trials[0],
    trials,
  };
}
export default function Evidence({ save, close }) {
  const [clips, loaded] = useState({}),
    [failed, fail] = useState([]),
    [attempt, retry] = useState(0),
    [i, pick] = useState(4),
    [stress, simulate] = useState(-1);
  useEffect(() => {
    let active = true;
    for (const d of demos) {
      get(d.code)
        .then((clip) => {
          const result = { ...clip, check: test(clip) };
          if (active) loaded((prev) => ({ ...prev, [d.code]: result }));
        })
        .catch(() => {
          if (active) fail((prev) => [...prev, d.code]);
        });
    }
    return () => {
      active = false;
    };
  }, [attempt]);
  const ready = demos.filter((d) => clips[d.code]);
  const c = clips[demos[i].code] || clips[ready[0]?.code];
  const checks = ready.map((d) => clips[d.code].check);
  const trials = checks.flatMap((v) => v.trials);
  const counts = [
    checks.filter((v) => v.rawDigitAlert).length,
    checks.filter((v) => v.actual.level).length,
    trials.filter((v) => v.matched).length,
  ];
  const trial = c?.check.trials[stress];
  return (
    <section className="proof">
      <div className="line">
        <strong>SARVAM AUDIO · PAYMENT TEST</strong>
        <button onClick={close}>Back to release checks</button>
      </div>
      <h2>Can you catch a tenfold payment error?</h2>
      <p>
        Play the original message and compare the written amount with the
        transcript. Then change the amount in text to test the alert.
      </p>
      {failed.length > 0 && (
        <div className="warn" role="alert">
          {failed.length} unavailable. Results cover loaded clips only.{" "}
          <button
            onClick={() => {
              fail([]);
              retry(attempt + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}
      {!c && !failed.length && <p role="status">Loading recordings…</p>}
      {c && (
        <>
          <div className="proofStats">
            {[
              "Raw digit alerts",
              "Alerts after checks",
              "Text checks passed",
            ].map((title, j) => (
              <div key={title}>
                <strong>
                  {counts[j]} / {j === 2 ? trials.length : checks.length}
                </strong>
                {title}
              </div>
            ))}
          </div>
          <p className="helper">
            The first two counts use saved Saaras transcripts. The third uses
            three simulated errors and one equivalent amount per loaded clip.
            These checks measure the text rules only.
          </p>
          <div className="chips">
            {demos.map((x, j) => (
              <button
                key={x.code}
                disabled={!clips[x.code]}
                aria-pressed={c.code === x.code}
                onClick={() => {
                  pick(j);
                  simulate(-1);
                }}
              >
                {x.name} {x.variant ? "B" : "A"}
              </button>
            ))}
          </div>
          <div className="proofGrid">
            <article>
              <h3>
                {c.name} · {c.variant ? "Ungrouped" : "Grouped"} digits
              </h3>
              <p className="helper">Original audio · {c.speaker}</p>
              <audio
                key={"original-"+c.code}
                controls
                preload="metadata"
                src={"data:audio/wav;base64," + c.audio}
              />
              <b>Approved script</b>
              <blockquote>{c.script}</blockquote>
              <b>Saaras transcript</b>
              <Segments
                key={c.code}
                audio={c.audio}
                words={c.words}
                transcript={c.transcript}
                created={c.created}
              />
              <p>
                {c.check.wordError}% word error · {c.ttsMs} ms synthesis ·{" "}
                {c.sttMs} ms transcription
              </p>
            </article>
            <article>
              <h3>What changed?</h3>
              <p className={c.check.actual.level ? "warn" : "ok"}>
                {c.check.actual.level
                  ? "Check the transcript by ear."
                  : c.check.actual.alias
                    ? "Same amount written in words."
                    : "Same rupee amount. Only the digit format changed."}
              </p>
              <h3>Test a change</h3>
              <p className="helper">
                Simulated text only. The recording stays the same.
              </p>
              <div className="controlGrid">
                {c.check.trials.map((v, k) => (
                  <button
                    key={v.name}
                    aria-pressed={stress === k}
                    onClick={() => simulate(k)}
                  >
                    <b>{v.value}</b>
                    <span>{v.name}</span>
                  </button>
                ))}
              </div>
              {trial ? (
                <div
                  role="status"
                  className={trial.check.level ? "warn" : "ok"}
                >
                  <strong>
                    {trial.check.level === 2
                      ? "Hold"
                      : trial.check.level
                        ? "Review"
                        : "No text alert"}{" "}
                    · {trial.name}
                  </strong>
                  <p>{trial.altered}</p>
                  {trial.check.level
                    ? "Replay the original amount and compare it with this text."
                    : "The amount is unchanged. Only the numeral format differs."}
                </div>
              ) : (
                <p className="helper">
                  Pick an example to compare it with the approved script.
                </p>
              )}
              {trial && (
                <button onClick={() => simulate(-1)}>Reset simulation</button>
              )}
            </article>
          </div>
          <button
            onClick={() =>
              save(
                "awaaz-evidence.json",
                JSON.stringify(
                  {
                    schema: "awaaz-proof-v2",
                    loaded: checks.length,
                    total: demos.length,
                    passed: counts[2],
                    textChecks: trials.length,
                    source:
                      "Public synthetic speech clips. Each has four separate text controls.",
                    cases: checks,
                  },
                  null,
                  2,
                ),
              )
            }
          >
            Download test evidence
          </button>
        </>
      )}
    </section>
  );
}
