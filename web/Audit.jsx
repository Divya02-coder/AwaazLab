import React, { useState } from "react";
import { compare, strip } from "./data.js";

export function Audit({ d, lang, api, request, download }) {
  const [dict, setDict] = useState(null),
    [mode, select] = useState("original"),
    [checks, save] = useState({});
  React.useEffect(() => {
    setDict(null);
    select("original");
    save({});
  }, [d.audio]);
  const [text, transcript] =
    mode === "edit"
      ? [dict.raw, dict.edited]
      : mode === "finished"
        ? [strip(d.script), dict.edited]
        : [strip(d.script), d.transcript || ""];
  const ready = !!(text.trim() && transcript.trim());
  const local = ready ? compare(text, transcript) : null;
  const canSend =
    ready && Array.from(text).length <= 500 && transcript.length <= 3000;
  const { prism, second } = checks[mode] || {};
  function review(action) {
    request("Reviewing text", async () => {
      const result = await api(action, { text, transcript, lang });
      save((old) => ({ ...old, [mode]: { ...old[mode], [action]: result } }));
    });
  }
  return (
    <details className="tools audit">
      <summary>Check meaning · Dictate and Prism</summary>
      <p>
        Does cleanup change what a customer reads? Start with the transcript or
        compare the raw and edited versions of one clip. Each model button uses
        one live request.
      </p>
      {d.audio && (
        <>
          <button
            disabled={d.metrics?.duration > 30}
            onClick={() =>
              request("Comparing raw and edited speech", async () => {
                const value = await api("dictate", { lang, audio: d.audio });
                setDict(value);
                select(value.degraded ? "original" : "edit");
                save((old) => ({ original: old.original }));
              })
            }
          >
            Compare with Dictate
          </button>
          <p className="helper">
            Sends this clip to Sarvam. Use approved audio up to 30 seconds.
          </p>
        </>
      )}
      {dict && (
        <>
          <p>
            <b>Raw</b> · {dict.raw}
          </p>
          <p>
            <b>Edited</b> · {dict.edited}
          </p>
          {dict.degraded ? (
            <p className="warn">
              Finishing unavailable. Treat this as raw speech only.
            </p>
          ) : (
            <label>
              Comparison
              <select value={mode} onChange={(e) => select(e.target.value)}>
                <option value="original">Script vs current transcript</option>
                <option value="edit">Dictate raw vs edited</option>
                <option value="finished">Script vs edited</option>
              </select>
            </label>
          )}
        </>
      )}
      {ready ? (
        <>
          <p>
            <b>Reference</b> · {text}
          </p>
          <p>
            <b>Candidate</b> · {transcript}
          </p>
          <p className={local.flag || local.wording ? "warn" : "ok"}>
            {local.flag
              ? "Check digits. "
              : local.amountAlias
                ? "Equivalent amount written differently. "
                : "No digit alert. "}
            {local.wording ? "Check status or negation. " : ""}Verify by ear.
          </p>
          <div className="actions">
            <button disabled={!canSend} onClick={() => review("prism")}>
              Check with Prism
            </button>
            <button disabled={!canSend} onClick={() => review("second")}>
              Second opinion · Gemma 4
            </button>
          </div>
          <p className="helper">
            {canSend
              ? "Both send the selected text pair to Sarvam. Gemma 4 runs on Token Factory."
              : "Use a reference under 501 characters and candidate under 3,001."}
          </p>
          {prism && (
            <div aria-live="polite">
              <b>Prism · text only</b>
              {Object.entries(prism.results).map(([k, v]) => (
                <p
                  key={k}
                  className={
                    ["changed", "uncertain"].includes(v.choice)
                      ? "warn"
                      : "helper"
                  }
                >
                  {k === "numbers" ? "Numbers" : "Outcome"} · {v.choice} ·{" "}
                  {(100 * v.probability).toFixed(1)}% model probability
                </p>
              ))}
              <p>
                Model probabilities describe the chosen labels. Listen to
                resolve disagreements.
              </p>
            </div>
          )}
          {second && (
            <p>
              <b>Gemma 4</b> · {second.note}
            </p>
          )}
          <button
            onClick={() =>
              download({
                schema: "awaaz-audit-v1",
                lang,
                origin: d.origin,
                speaker: d.generation?.speaker,
                mode,
                text,
                transcript,
                local,
                dict,
                prism,
                second,
              })
            }
          >
            Export comparison JSON
          </button>
        </>
      ) : (
        <p>Enter a script and transcript or compare a clip with Dictate.</p>
      )}
    </details>
  );
}
