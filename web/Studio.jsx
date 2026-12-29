import { clipCache } from "./controls.js";
import { Share, Reviews, Wave } from "./Listening.jsx";
import { options } from "./reviews.js";
import React, { useEffect, useState } from "react";
import { demos } from "./cases.js";
import { Findings } from "./Retest.jsx";
import { languages, strip, compare } from "./data.js";
export function Tools({ d, lang, request, api }) {
  const [out, set] = useState(null);
  useEffect(() => set(null), [d.script, d.audio, lang]);
  function check(action) {
    request("Checking with Sarvam", async () => {
      set(null);
      const r = await api(
        action,
        action === "english"
          ? { audio: d.audio, lang }
          : { text: strip(d.script), lang },
      );
      set(
        action === "identify"
          ? {
              label: "Language and script",
              value: [
                r.language,
                r.script,
                r.language !== lang
                  ? "Different from selected voice language. Check mixed-language text."
                  : "Matches selected language.",
              ]
                .filter(Boolean)
                .join(" · "),
            }
          : action === "english"
            ? { label: "English translation of audio", value: r.transcript }
            : { label: "Pronunciation guide in Latin script", value: r.text },
      );
    });
  }
  return (
    <details className="tools">
      <summary>Sarvam language checks</summary>
      <p>Each action uses one live request. The reference stays unchanged.</p>
      <div className="actions">
        <button disabled={!strip(d.script)} onClick={() => check("identify")}>
          Identify language
        </button>
        <button
          disabled={lang === "en-IN" || !strip(d.script)}
          onClick={() => check("romanize")}
        >
          Romanize script
        </button>
        <button
          disabled={!d.audio || lang === "en-IN"}
          onClick={() => check("english")}
        >
          Translate audio to English
        </button>
      </div>
      {out && (
        <div className="tip">
          <div>
            <b>{out.label}</b>
            <p>{out.value}</p>
          </div>
        </div>
      )}
    </details>
  );
}
export const get = clipCache(fetchClip, demos);
async function fetchClip(code, key) {
  const r = await fetch(
    "/api/demos" + (code ? "?clip=" + code : ""),
    key
      ? {
          method: "POST",
          headers: {
            "x-lab-key": key,
            "x-publish": "public-synthetic-pair-v1",
          },
        }
      : {},
  );
  if (!r.headers.get("content-type")?.includes("json"))
    throw Error("Library request failed. Reload and retry.");
  const o = await r.json();
  if (!r.ok) throw Error(o.error || "Library unavailable");
  return o;
}
export function Studio({ enterLab, secret, request, download, inspect, work }) {
  const [clips, set] = useState({}),
    [available, ready] = useState(null),
    [err, error] = useState(""),
    [i, choose] = useState(() =>
      Math.max(
        0,
        languages
          .slice(0, 3)
          .findIndex((r) => location.hash === "#demos/" + r[1]),
      ),
    ),
    [response, newResponse] = useState(() => crypto.randomUUID()),
    [listened, mark] = useState({}),
    [ok, agree] = useState(false),
    [rev, flip] = useState(() => Math.random() < 0.5),
    [votes, vote] = useState({}),
    [show, reveal] = useState(false),
    [note, write] = useState("");
  const [help, assistance] = useState(""),
    [friction, describe] = useState("");
  const pair = demos.filter((x) => x.i === i);
  if (rev) pair.reverse();
  const missing = pair.filter((x) => !clips[x.code]);
  const complete = !missing.length;
  const keep = (o) => set((a) => ({ ...a, [o.code]: o }));
  useEffect(() => {
    let active = true;
    get()
      .then(async ({ available: ids }) => {
        if (!active) return;
        const results = await Promise.allSettled(
          ids.map(async (code) => {
            const o = await get(code);
            if (active) keep(o);
          }),
        );
        if (active) {
          ready(ids);
          if (results.some((r) => r.status === "rejected"))
            error("Some recordings could not load. Refresh to retry.");
        }
      })
      .catch((e) => {
        if (active) error(e.message);
      });
    return () => {
      active = false;
    };
  }, []);
  function reset(n) {
    if (n === i && !show) return;
    assistance("");
    describe("");
    choose(n);
    newResponse(crypto.randomUUID());
    mark({});
    history.replaceState(null, "", "#demos/" + languages[n][1]);
    flip(Math.random() < 0.5);
    vote({});
    write("");
    reveal(false);
    agree(false);
  }
  function publish() {
    request("Generating and publishing fixed clips", async () => {
      for (const x of missing) {
        keep(await get(x.code, secret));
      }
      agree(false);
    });
  }
  const report = () =>
    download({
      schema: "awaaz-listening-v1",
      response,
      question: "Does digit grouping change the spoken amount?",
      language: languages[i][1],
      reviewerNote: note,
      usability: { help, friction },
      takes: pair.map(({ code }, j) => {
        const { audio, ...meta } = clips[code];
        return {
          ...meta,
          currentCheck: compare(meta.script, meta.transcript),
          played: !!listened[code],
          label: j ? "B" : "A",
          heard: votes[code] || "Skipped",
        };
      }),
    });
  return (
    <div className="studio">
      <div className="intro">
        <div className="eyebrow">SARVAM AI / BLIND LISTENING TEST</div>
        <h1>Did the voice get the amount right?</h1>
        <p>
          Listen to two payment messages. Only a comma changed in the script.
          Compare what you hear with the Saaras transcript.
        </p>
        <div className="flow">
          <span>01　Listen</span>
          <span>02　Pick the amounts</span>
          <span>03　Check the evidence</span>
        </div>
      </div>
      <section>
        <div className="line demoBar">
          <div className="chips">
            {languages.slice(0, 3).map(([name, lang], k) => (
              <button
                key={lang}
                disabled={!available && !err}
                aria-pressed={i === k}
                onClick={() => reset(k)}
              >
                {name}
              </button>
            ))}
          </div>
          <Share key={i} lang={languages[i][1]} />
        </div>
        {err && (
          <div className="warn">
            {err} <button onClick={() => location.reload()}>Retry</button>
          </div>
        )}
        {err && !complete ? (
          <p>Choose another available pair or try a sample in Voice lab.</p>
        ) : !available ? (
          <p>Checking published audio…</p>
        ) : (
          <>
            {complete && (
              <>
                <div className="progressNote" role="status">
                  {show
                    ? !votes[pair[0].code]
                      ? "Evidence only · no answers recorded"
                      : pair.every((x) => votes[x.code] === "₹1,500")
                        ? "Both answers match the intended ₹1,500. Compare the transcripts below."
                        : "Both scripts intended ₹1,500. Replay the unclear or different take before reporting an issue."
                    : (() => {
                        const k = pair.findIndex(
                          (x) => !listened[x.code] || !votes[x.code],
                        );
                        return k < 0
                          ? "Ready · reveal both takes to check your answers."
                          : (listened[pair[k].code]
                              ? "Choose an amount for "
                              : "Play to the end · ") +
                              (k ? "Take B" : "Take A");
                      })()}
                </div>
                <div className="cols">
                  {pair.map(({ code }, j) => {
                    const o = clips[code],
                      r = compare(o.script, o.transcript);
                    return (
                      <article key={code}>
                        <div className="line">
                          <h2>Take {j ? "B" : "A"}</h2>
                          <span className="chip">
                            {listened[code] ? "Played" : "Sarvam TTS"}
                          </span>
                        </div>
                        <Wave
                          audio={o.audio}
                          label={j ? "Take B" : "Take A"}
                          played={() => mark((a) => ({ ...a, [code]: true }))}
                        />
                        {!show ? (
                          <label>
                            Which amount did you hear?
                            <select
                              value={votes[code] || ""}
                              onChange={(e) =>
                                vote({ ...votes, [code]: e.target.value })
                              }
                            >
                              <option value="">Choose an answer</option>
                              {options.map((x) => (
                                <option key={x}>{x}</option>
                              ))}
                            </select>
                          </label>
                        ) : (
                          <>
                            <p>Your answer · {votes[code] || "Skipped"}</p>
                            <b>Original</b>
                            <p>{o.script}</p>
                            <b>Saaras · code-mixed</b>
                            <p>{o.transcript}</p>
                            <div
                              className={
                                r.flag || votes[code] !== "₹1,500"
                                  ? "warn"
                                  : "ok"
                              }
                            >
                              {r.flag
                                ? "Check transcript digits by ear"
                                : votes[code] !== "₹1,500"
                                  ? "Replay to verify the amount"
                                  : "Your answer and the transcript agree on the amount"}
                            </div>
                            <p>
                              {r.amountAlias
                                ? "Equivalent amount in words · "
                                : ""}
                              {r.wer}% word error rate · {o.ttsMs} ms synthesis
                            </p>
                            <button
                              onClick={() =>
                                work("Loading take", () => inspect(o))
                              }
                            >
                              Inspect in voice lab
                            </button>
                          </>
                        )}
                      </article>
                    );
                  })}
                </div>
                {!show ? (
                  <div className="actions">
                    <button
                      className="primary"
                      disabled={pair.some(
                        (x) => !votes[x.code] || !listened[x.code],
                      )}
                      onClick={() => reveal(true)}
                    >
                      Reveal both takes
                    </button>
                    <button
                      onClick={() => {
                        vote({});
                        reveal(true);
                      }}
                    >
                      Skip to evidence
                    </button>
                    <span className="helper">
                      Play both clips to the end and choose an answer for each.
                    </span>
                  </div>
                ) : (
                  <>
                    <p>
                      {pair.map((x) => clips[x.code].speaker)[0]} · Plain · 16
                      kHz · Saaras v4. One pair is a listening test, not proof
                      of model accuracy. Raw word error counts changes in
                      formatting too.
                    </p>
                    <div className="insight">
                      <b>What changed?</b>
                      <p>
                        {pair.every(
                          (x) =>
                            compare(
                              clips[x.code].script,
                              clips[x.code].transcript,
                            ).amountAlias,
                        )
                          ? "Both transcripts wrote the amount in words. That increases word error even when the value is preserved."
                          : "Compare the transcribed amounts with your own answers. Matching digits alone cannot verify pronunciation."}{" "}
                        A single pair cannot establish a systematic effect.
                      </p>
                    </div>
                    {votes[pair[0].code] && (
                      <div className="testNotes">
                        <h3>How did the test go?</h3>
                        <label>
                          Could you finish without help?
                          <select
                            value={help}
                            onChange={(e) => assistance(e.target.value)}
                          >
                            <option value="">Optional</option>
                            <option>Yes, independently</option>
                            <option>I needed help</option>
                          </select>
                        </label>
                        <label>
                          What surprised you or slowed you down?
                          <textarea
                            maxLength={500}
                            value={friction}
                            onChange={(e) => describe(e.target.value)}
                            placeholder="Leave out names and personal details"
                          />
                        </label>
                        <p>
                          These optional notes stay in this tab until you
                          export. Send the file privately to the tester
                          coordinator.
                        </p>
                        <button className="primary" onClick={report}>
                          Save listening review
                        </button>
                      </div>
                    )}
                    <div className="insight">
                      <b>Would the check catch an extra zero?</b>
                      <p>
                        Replay six published clips and test a simulated amount
                        change. Your current review stays in this tab.
                      </p>
                      <a
                        href="/#evidence"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open the payment test in a new tab ↗
                      </a>
                    </div>
                    <Findings
                      clips={clips}
                      download={download}
                      request={request}
                    />
                    <label>
                      Feedback for the model team
                      <textarea
                        value={note}
                        onChange={(e) => write(e.target.value)}
                        placeholder="Which take, what you heard, and how to reproduce it"
                      />
                    </label>
                    <div className="actions">
                      <button className="primary" onClick={report}>
                        Export feedback JSON
                      </button>
                      <button onClick={() => reset(i)}>
                        Shuffle and retry
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
            {!complete && (
              <div className="prepare">
                <h2>
                  {missing.length === 2
                    ? "Pair awaiting publication"
                    : "One take saved · finish the pair"}
                </h2>
                <p>
                  Only the fixed synthetic examples below can be published. No
                  microphone, upload or custom text is accepted.
                </p>
                {demos
                  .filter((x) => x.i === i)
                  .map((x) => (
                    <p key={x.code}>
                      <b>{x.variant ? "Ungrouped" : "Grouped"}</b> · {x.script}{" "}
                      {clips[x.code] ? "✓" : ""}
                    </p>
                  ))}
                <p>
                  Uses Sarvam’s latest TTS model and Saaras v4. Each missing
                  clip requires two requests on your key. Successful clips are
                  saved publicly on Netlify for replay. A failed request may
                  still use credits.
                </p>
                <label>
                  <input
                    type="checkbox"
                    checked={ok}
                    onChange={(e) => agree(e.target.checked)}
                  />{" "}
                  I have permission to publish this synthetic audio and its
                  transcripts for public replay.
                </label>
                <button className="primary" disabled={!ok} onClick={publish}>
                  {secret
                    ? "Generate and publish · up to " +
                      2 * missing.length +
                      " calls"
                    : "Connect Sarvam to publish"}
                </button>
              </div>
            )}
          </>
        )}
      </section>
      <div className="line labLinks">
        <p>Replay uses saved recordings. No API key or credits needed.</p>
        <button onClick={enterLab}>Open voice lab →</button>
      </div>
      {available && <Reviews clips={clips} download={download} />}
    </div>
  );
}
