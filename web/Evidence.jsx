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
  const altered = script.replace(/₹(?:1,?500|१,?५००)/, "₹15,000");
  if (altered === script) throw Error("Unexpected reference amount.");
  const stress = inspectText(script, altered);
  return {
    code,
    rawDigitAlert: raw.digitFlag,
    wordError: raw.wer,
    actual: result,
    synthetic: { altered, check: stress },
  };
}
export default function Evidence({ save, close }) {
  const [clips, loaded] = useState([]),
    [failed, fail] = useState(false),
    [attempt, retry] = useState(0),
    [i, pick] = useState(4),
    [stress, simulate] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all(
      demos.map(async (d) => {
        const clip = await get(d.code);
        if (
          clip.code !== d.code ||
          clip.script !== d.script ||
          !clip.audio ||
          !clip.transcript
        )
          throw Error();
        return { ...clip, check: test(clip) };
      }),
    )
      .then((data) => {
        if (active) loaded(data);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const c = clips[i],
    checks = clips.map((v) => v.check),
    counts = [
      checks.filter((v) => v.rawDigitAlert).length,
      checks.filter((v) => v.actual.level).length,
      checks.filter((v) => v.synthetic.check.level === 2).length,
    ];
  return (
    <section className="proof">
      <div className="line">
        <strong>SARVAM AUDIO · PAYMENT TEST</strong>
        <button onClick={close}>Back to release checks</button>
      </div>
      <h2>Does ₹१,५०० mean ₹1500?</h2>
      <p>
        Play the original message and compare the written amount with the
        transcript. Then change the amount in text to test the alert.
      </p>
      {!c ? (
        failed ? (
          <div role="alert">
            Could not load all six recordings.{" "}
            <button
              onClick={() => {
                fail(false);
                retry(attempt + 1);
              }}
            >
              Retry
            </button>
          </div>
        ) : (
          <p role="status">Checking six published clips…</p>
        )
      ) : (
        <>
          <div className="proofStats">
            {[
              "Raw digit alerts",
              "Alerts after checks",
              "Planted errors caught",
            ].map((title, j) => (
              <div key={title}>
                <strong>{counts[j]} / 6</strong>
                {title}
              </div>
            ))}
          </div>
          <p className="helper">
            The first two counts use saved Saaras transcripts. The third uses
            six artificial text changes. All six scripts represent the same
            amount. This small test cannot establish speech accuracy.
          </p>
          <div className="chips">
            {clips.map((x, j) => (
              <button
                key={x.code}
                aria-pressed={i === j}
                onClick={() => {
                  pick(j);
                  simulate(false);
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
                key={c.code}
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
              <p>
                The check preserves the value and compares the rest of the
                sentence. Listen to verify pronunciation separately.
              </p>
              <button
                className="primary"
                aria-pressed={stress}
                onClick={() => simulate(!stress)}
              >
                {stress ? "Hide simulated change" : "Test ₹15,000 instead"}
              </button>
              {stress && (
                <div role="status" className="warn">
                  <b>
                    {c.check.synthetic.check.level === 2 ? "Hold" : "Review"} ·
                    Simulated text only
                  </b>
                  <p>{c.check.synthetic.altered}</p>₹1,500 → ₹15,000. The
                  original audio and saved transcript are unchanged.
                </div>
              )}
            </article>
          </div>
          <button
            onClick={() =>
              save(
                "awaaz-evidence.json",
                JSON.stringify(
                  {
                    schema: "awaaz-proof-v1",
                    source:
                      "Six public synthetic speech clips. Altered text is a separate control.",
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
