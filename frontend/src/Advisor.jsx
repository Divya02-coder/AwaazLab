import React from "react";

export function Planner({ current, text, load, apply, selected }) {
  const tag = current?.delivery;
  const tooLong =
    tag && tag !== "Plain" && [...text].length + tag.length + 2 > 500;
  return (
    <aside className="insight">
      <small>SARVAM 105B • SCRIPT REVIEW</small>
      {!current ? (
        <>
          <p>
            Get a delivery suggestion and one detail to check by ear. Only the
            script and language go to 105B.
          </p>
          <button
            type="button"
            disabled={!text.trim() || [...text].length > 500}
            onClick={load}
          >
            Suggest delivery · 1 call
          </button>
        </>
      ) : (
        <>
          <h3>{current.intent}</h3>
          <p>
            <b>{tag}</b> · {current.rationale}
          </p>
          <p>
            <b>Listen for</b> {current.listen_for}
          </p>
          <button
            type="button"
            onClick={() => apply(tag)}
            disabled={selected === tag || tooLong}
          >
            {tooLong
              ? "Shorten the script to fit the tag"
              : selected === tag
                ? "Delivery selected"
                : "Use " + tag}
          </button>
        </>
      )}
    </aside>
  );
}
export function Investigator({ value, run, busy }) {
  return (
    <aside className="insight">
      <small>SARVAM 105B • TEXT ONLY</small>
      {value ? (
        <>
          <h3>{value.assessment.replaceAll("_", " ")}</h3>
          <p>{value.hypothesis}</p>
          <p>
            <b>Listen again</b> {value.listening_check}
          </p>
          <p>
            <b>Suggested experiment</b> {value.next_experiment}
          </p>
          <p className="text-xs">Verify by ear before attributing a fault.</p>
        </>
      ) : (
        <>
          <p>
            Compare script, transcript and number checks. Audio and listener
            notes stay out of this request.
          </p>
          <button type="button" disabled={busy} onClick={run}>
            Investigate · 1 call
          </button>
        </>
      )}
    </aside>
  );
}
