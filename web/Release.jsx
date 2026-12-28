import Evidence from "./Evidence.jsx";
import React, { useState, useRef, useMemo } from "react";
import { sample, evaluate, align, brief, subtitles } from "./release.js";
import { languages, compare } from "./data.js";
function save(name, body) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([body], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export function Release({ api, request, work }) {
  const [proof, showProof] = useState(() => location.hash === "#evidence");
  function toggleProof(on) {
    showProof(on);
    history.replaceState(null, "", on ? "#evidence" : "#releases");
    window.scrollTo(0, 0);
  }
  const [rows, set] = useState(sample),
    [source, origin] = useState("Synthetic examples"),
    [selected, pick] = useState(0),
    [filter, filterBy] = useState("All"),
    [before, fileA] = useState(),
    [after, fileB] = useState(),
    [turns, load] = useState([]),
    [cue, choose] = useState(0),
    [ref, reference] = useState(""),
    [base, previous] = useState(""),
    [entry, edit] = useState(sample[0][3]),
    [kind, switchTo] = useState("Local SRT"),
    [ids, update] = useState({ lang: "hi-IN" }),
    [token, auth] = useState("");
  const panel = useRef(null);
  const report = useMemo(() => evaluate(rows), [rows]),
    current = report.cases[selected],
    line = rows[selected],
    flag = report.decision;
  function replace(data, name) {
    const r = evaluate(data);
    set(data);
    origin(name);
    filterBy("All");
    const n = r.cases.findIndex((x) => x.next.level);
    pick(Math.max(0, n));
    edit(data[Math.max(n, 0)][3]);
  }
  function open(i) {
    if (window.innerWidth <= 780)
      panel.current?.scrollIntoView({ block: "start" });
    pick(i);
    edit(rows[i][3]);
  }
  function field(key, label) {
    return (
      <label key={key}>
        {label}
        <input
          autoComplete="off"
          value={ids[key] || ""}
          onChange={(e) => {
            update({ ...ids, [key]: e.target.value });
            load([]);
          }}
        />
      </label>
    );
  }
  function read(turns) {
    load(turns);
    choose(0);
  }
  const results = report.cases.filter(
    (c) =>
      filter === "All" ||
      (filter === "Open" ? c.next.level > 0 : c.change === "Resolved"),
  );
  function compareFiles() {
    work("Checking both CSVs", async () => {
      if (before.size > 250000 || after.size > 250000)
        throw Error("Each CSV must be under 250 KB.");
      replace(align(await before.text(), await after.text()), "CSV comparison");
    });
  }
  function importTurn() {
    if (kind === "Voice Agents")
      work("Fetching assistant replies", async () => {
        const res = await fetch("/api/agent-turns", {
          method: "POST",
          headers: { "content-type": "application/json", "x-lab-key": token },
          body: JSON.stringify(ids),
        });
        const v = await res.json();
        if (!res.ok) throw Error(v.error);
        read(v.turns);
        auth("");
      });
    else
      request("Fetching current subtitles", async () =>
        read(
          subtitles(
            (await api("studio-captions", { job: ids.job, lang: ids.lang }))
              .srt,
          ),
        ),
      );
  }
  if (proof)
    return (
      <div className="release">
        <Evidence save={save} close={() => toggleProof(false)} />
      </div>
    );
  return (
    <div className="release">
      <div className="releaseTop">
        <div>
          <small>
            {source} · {rows.length} {rows.length === 1 ? "case" : "cases"}
          </small>
          <h2 aria-live="polite">
            {flag}
            {report.critical
              ? " · Verify before shipping"
              : report.review
                ? " · Listen before shipping"
                : " · Verify audio separately"}
          </h2>
          <p>
            Compare an approved script with two versions of a transcript. A
            change in digits or tracked terms can put the release on hold.
          </p>
          <button
            className="jump"
            onClick={() => panel.current?.scrollIntoView({ block: "start" })}
          >
            Inspect case {selected + 1} ↓
          </button>
        </div>
        <div className="scoreline">
          {[
            [report.critical, "High priority"],
            [report.review, "Other changes"],
            [report.newIssues, "New or worse"],
            [report.resolved, "Resolved"],
          ].map(([n, l]) => (
            <div key={l}>
              <strong>{n}</strong>
              {l}
            </div>
          ))}
        </div>
      </div>
      <section>
        <div className="actions">
          <button className="primary" onClick={() => toggleProof(true)}>
            Replay six Sarvam clips
          </button>
          <button onClick={() => replace(sample, "Synthetic examples")}>
            Reset example
          </button>
          <button
            onClick={() =>
              save(
                "awaaz-release.json",
                JSON.stringify({ ...report, source }, null, 2),
              )
            }
          >
            Export report
          </button>
          <button
            onClick={() => save("awaaz-cowork.md", brief(report, source))}
          >
            Download Cowork brief
          </button>
        </div>
        <p className="helper">
          Exports omit script text, IDs, audio and keys. Attach the Markdown
          brief in Sarvam Cowork to draft a QA handoff. Nothing is sent
          automatically.
        </p>
        <details className="tools">
          <summary>Compare two CSV files locally</summary>
          <p>
            Use the same unique scripts in both files. Headers must be
            script,transcript. Up to 100 rows. Quote text containing commas.
          </p>
          <div className="duo">
            <label>
              Baseline CSV
              <input
                type="file"
                accept=".csv"
                onChange={(e) => fileA(e.target.files[0])}
              />
            </label>
            <label>
              Candidate CSV
              <input
                type="file"
                accept=".csv"
                onChange={(e) => fileB(e.target.files[0])}
              />
            </label>
          </div>
          <div className="actions">
            <button
              className="primary"
              disabled={!before || !after}
              onClick={compareFiles}
            >
              Compare files
            </button>
            {[2, 3].map((col, i) => (
              <button
                key={col}
                onClick={() =>
                  save(
                    (i ? "candidate" : "baseline") + ".csv",
                    "script,transcript\n" +
                      sample
                        .map((r) =>
                          [r[1], r[col]]
                            .map((s) => '"' + s.replaceAll('"', '""') + '"')
                            .join(","),
                        )
                        .join("\n"),
                  )
                }
              >
                Sample {i ? "candidate" : "baseline"}
              </button>
            ))}
          </div>
        </details>
        <details className="tools">
          <summary>
            Check a Voice Agents reply or Content Studio subtitle
          </summary>
          <p>
            Use authorized test material only. Live imports pass through the
            server. Compare one selected line in the same language. This
            replaces the current results.
          </p>
          <div className="chips">
            {["Local SRT", "Content Studio", "Voice Agents"].map((k) => (
              <button
                key={k}
                aria-pressed={kind === k}
                onClick={() => {
                  switchTo(k);
                  load([]);
                  auth("");
                  reference("");
                  previous("");
                }}
              >
                {k}
              </button>
            ))}
          </div>
          {kind === "Local SRT" ? (
            <label>
              Subtitle file
              <input
                type="file"
                accept=".srt"
                onChange={(e) => {
                  const f = e.target.files[0];
                  load([]);
                  if (f)
                    work("Reading subtitles", async () => {
                      if (f.size > 250000)
                        throw Error("Use an SRT under 250 KB.");
                      read(subtitles(await f.text()));
                    });
                }}
              />
            </label>
          ) : (
            <>
              {kind === "Voice Agents" ? (
                <>
                  <div className="duo">
                    {field("org", "Organization ID")}
                    {field("workspace", "Workspace ID")}
                    {field("agent", "Agent ID")}
                    {field("interaction", "Interaction ID (date/id)")}
                  </div>
                  <label>
                    Voice Agents analytics key
                    <input
                      type="password"
                      autoComplete="off"
                      value={token}
                      onChange={(e) => auth(e.target.value)}
                    />
                  </label>
                </>
              ) : (
                <div className="duo">
                  {field("job", "Dubbing job ID")}
                  <label>
                    Subtitle language
                    <select
                      value={ids.lang}
                      onChange={(e) => {
                        update({ ...ids, lang: e.target.value });
                        load([]);
                      }}
                    >
                      {languages.map(([n, l]) => (
                        <option key={l} value={l}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              <button
                disabled={kind === "Voice Agents" ? !token : !ids.job}
                onClick={() => {
                  load([]);
                  importTurn();
                }}
              >
                {kind === "Voice Agents"
                  ? "Get assistant replies"
                  : "Get published SRT"}
              </button>
            </>
          )}
          {turns.length > 0 && (
            <>
              <label>
                Choose line
                <select value={cue} onChange={(e) => choose(+e.target.value)}>
                  {turns.map((x, i) => (
                    <option key={i} value={i}>
                      {x.label}
                    </option>
                  ))}
                </select>
              </label>
              <blockquote>{turns[cue].text}</blockquote>
              <label>
                Approved script
                <textarea
                  maxLength={500}
                  value={ref}
                  onChange={(e) => reference(e.target.value)}
                />
              </label>
              <label>
                Previous transcript (optional, defaults to approved script)
                <textarea
                  maxLength={500}
                  value={base}
                  onChange={(e) => previous(e.target.value)}
                />
              </label>
              <button
                className="primary"
                disabled={!ref.trim()}
                onClick={() =>
                  work("Comparing", async () =>
                    replace(
                      [
                        [
                          turns[cue].label,
                          ref.trim(),
                          base.trim() || ref.trim(),
                          turns[cue].text,
                        ],
                      ],
                      kind + (base.trim() ? "" : " · script baseline"),
                    ),
                  )
                }
              >
                Check selected line
              </button>
            </>
          )}
        </details>
      </section>
      <div className="triage">
        <section>
          <h2>Cases</h2>
          <div className="chips">
            {["All", "Open", "Resolved"].map((k) => (
              <button
                key={k}
                aria-pressed={filter === k}
                onClick={() => filterBy(k)}
              >
                {k}
              </button>
            ))}
          </div>
          <div className="queue">
            {results.map(({ row, change, next }) => (
              <button
                key={row}
                aria-pressed={selected === row - 1}
                onClick={() => open(row - 1)}
              >
                <b>
                  {row} · {rows[row - 1][0]}
                </b>
                <span>
                  {change} ·{" "}
                  {next.reasons.join(" + ") ||
                    (next.alias ? "Equivalent amount" : "No alerts")}
                </span>
              </button>
            ))}
            {!results.length && <p>No cases in this filter.</p>}
          </div>
        </section>
        <section>
          <h2 ref={panel} style={{ scrollMarginTop: 150 }}>
            Case {selected + 1} · {line[0]}
          </h2>
          <p className="helper">Approved script</p>
          <blockquote>{line[1]}</blockquote>
          <p className="helper">Previous transcript</p>
          <blockquote>{line[2]}</blockquote>
          <p className="helper">Candidate transcript</p>
          <blockquote>{line[3]}</blockquote>
          {current.next.reasons.includes("Digits") && (
            <p className="digitDiff">
              Expected{" "}
              <b>
                {compare(line[1], line[3]).expected.join(" · ") || "no digits"}
              </b>{" "}
              → Found{" "}
              <b>
                {compare(line[1], line[3]).heard.join(" · ") || "no digits"}
              </b>
            </p>
          )}
          <div className={current.next.level ? "warn" : "ok"}>
            {current.next.reasons.join(" · ") ||
              (current.next.alias
                ? "Equivalent rupee amount in words"
                : "No text alerts")}{" "}
            · {current.next.wer ?? "—"}% word error
          </div>
          <p>
            {current.next.level === 2
              ? "Replay the flagged detail with a fluent listener. Check the original audio before blaming synthesis."
              : current.next.level
                ? "Check the meaning by ear. Other changes can include punctuation or an important change of date."
                : "Listen for pronunciation and delivery before approval."}
          </p>
          <label>
            Simulate a replacement transcript
            <textarea
              maxLength={500}
              value={entry}
              placeholder="Enter a revised transcript"
              onChange={(e) => edit(e.target.value)}
            />
          </label>
          <button
            className="primary"
            disabled={!entry.trim() || entry === line[3]}
            onClick={() =>
              work("Rechecking", async () =>
                replace(
                  rows.map((r, i) =>
                    i === selected ? [...r.slice(0, 3), entry] : r,
                  ),
                  source.split(" · simulation")[0] + " · simulation",
                ),
              )
            }
          >
            Recheck simulation
          </button>
          <p className="helper">
            Simulation changes this report only. It cannot verify a fix to the
            audio.
          </p>
        </section>
      </div>
    </div>
  );
}
