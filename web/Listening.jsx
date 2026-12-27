import React, { useRef, useState, useEffect } from "react";
import { Play, Pause, Copy } from "lucide-react";
import { summarize } from "./reviews.js";
import { measure } from "./data.js";
export function Wave({ audio, label, played }) {
  const ref = useRef(null);
  const [metrics, set] = useState(null),
    [progress, seek] = useState(0),
    [playing, run] = useState(false),
    [failed, error] = useState(false);
  useEffect(() => {
    let active = true;
    measure(audio)
      .then((m) => {
        if (active) set(m);
      })
      .catch(() => {
        if (active) error(true);
      });
    return () => {
      active = false;
    };
  }, [audio]);
  const toggle = () =>
    playing ? ref.current.pause() : ref.current.play().catch(() => error(true));
  return (
    <div className="listenWave">
      <audio
        ref={ref}
        controls={failed}
        preload="metadata"
        src={"data:audio/wav;base64," + audio}
        onPlay={(e) => {
          document.querySelectorAll(".studio audio").forEach((a) => {
            if (a !== e.target) a.pause();
          });
          run(true);
        }}
        onPause={() => run(false)}
        onEnded={() => {
          played();
          seek(0);
          run(false);
        }}
        onTimeUpdate={(e) =>
          seek(e.target.currentTime / e.target.duration || 0)
        }
      />
      {!failed && (
        <>
          <button
            aria-label={(playing ? "Pause " : "Play ") + label}
            onClick={toggle}
          >
            {playing ? (
              <Pause fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
          </button>
          <div className="trace" aria-hidden="true">
            {metrics?.peaks.map((x, i) => (
              <i
                key={i}
                style={{
                  height: Math.max(5, x * 100) + "%",
                  opacity: i / 128 < progress ? 1 : 0.52,
                }}
              />
            ))}
          </div>
          <span>{metrics ? metrics.duration.toFixed(1) + "s" : "…"}</span>
        </>
      )}
    </div>
  );
}
export function Share({ lang }) {
  const [copied, set] = useState(false),
    [manual, show] = useState(false);
  const url = location.origin + location.pathname + "#demos/" + lang;
  return (
    <>
      <button
        className="flat"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            set(true);
            setTimeout(() => set(false), 3000);
          } catch {
            show(true);
          }
        }}
      >
        <Copy />
        {copied ? "Link copied" : "Copy blind test link"}
      </button>
      {manual && (
        <input readOnly value={url} onFocus={(e) => e.target.select()} />
      )}
    </>
  );
}
export function Reviews({ clips, download }) {
  const [stats, set] = useState(null),
    [message, msg] = useState("");
  return (
    <details className="tools">
      <summary>Combine listener reviews</summary>
      <p>
        Share the blind test link. Ask each listener to play both clips to the
        end, choose answers, reveal and export feedback JSON. Select the
        returned files here. They stay in this browser.
      </p>
      <input
        type="file"
        accept=".json"
        multiple
        aria-label="Listener feedback files"
        onChange={async (e) => {
          const files = Array.from(e.target.files);
          e.target.value = "";
          set(null);
          msg("");
          if (files.length > 50) return msg("Select at most 50 files.");
          const all = await Promise.all(
            files.map(async (f) => {
              try {
                return f.size < 100000 ? JSON.parse(await f.text()) : null;
              } catch {
                return null;
              }
            }),
          );
          set(summarize(all, clips));
        }}
      />
      {message && <p>{message}</p>}
      {stats && (
        <>
          <p>
            {stats.accepted} completed pairs · {stats.duplicates} duplicate
            exports · {stats.rejected} incomplete or invalid
          </p>
          {stats.rows.map((r) => (
            <p key={r.clip}>
              <b>
                {r.language} · {r.grouped ? "Grouped" : "Ungrouped"}
              </b>{" "}
              · {r.matched} matched · {r.different} different · {r.unclear}{" "}
              unclear
            </p>
          ))}
          <p>
            Counts are per response. A person can submit multiple tests. Files
            are self-reported and identities are not verified.
          </p>
          {!!stats.accepted && (
            <button onClick={() => download(stats)}>
              Export listening summary
            </button>
          )}
        </>
      )}
    </details>
  );
}
