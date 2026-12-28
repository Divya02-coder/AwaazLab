import { savedCue, validWords, findCues, stamp, cutWav } from "./segments.js";
// Accept the host's React instance so both builds use their own installed version.
export function segmentPanel(React) {
  const { useState, useEffect, useRef, useMemo } = React;
  return function Segments({
    audio,
    words,
    transcript = "",
    created,
    script = "",
  }) {
    const [buffer, decoded] = useState(null),
      [selection, set] = useState(null),
      [speed, rate] = useState(1),
      [loop, repeat] = useState(false),
      [context, pad] = useState(false),
      [error, fail] = useState(""),
      [playing, run] = useState(false),
      [cursor, move] = useState(null),
      [extend, ext] = useState(false),
      [note, mark] = useState("");
    const player = useRef(),
      url = useRef();
    useEffect(() => {
      function silence(e) {
        if (e.target !== player.current && e.target.tagName === "AUDIO")
          player.current?.pause();
      }
      document.addEventListener("play", silence, true);
      return () => document.removeEventListener("play", silence, true);
    }, []);
    function stop() {
      player.current?.pause();
      run(false);
      move(null);
    }
    function reset() {
      stop();
      set(null);
      ext(false);
      mark("");
      pad(false);
    }
    useEffect(() => {
      let active = true;
      decoded(null);
      fail("");
      async function decode() {
        const bytes = Uint8Array.from(atob(audio), (x) => x.charCodeAt(0));
        const ctx = new OfflineAudioContext(1, 1, 16000);
        const data = await ctx.decodeAudioData(bytes.buffer);
        if (active) decoded(data);
      }
      decode().catch(() => {
        if (active) fail("Segment preview unavailable. Try a PCM WAV.");
      });
      return () => {
        active = false;
        URL.revokeObjectURL(url.current);
      };
    }, [audio]);
    useEffect(() => {
      reset();
    }, [audio, transcript, words, created]);
    const duration = buffer?.duration || 0;
    const tokens = useMemo(
      () => validWords(words, duration),
      [words, duration],
    );
    const cues = useMemo(() => {
      const spans = findCues(tokens),
        saved = savedCue(created, transcript, duration);
      return spans.length ? spans : saved ? [saved] : [];
    }, [tokens, created, transcript, duration]);
    const bars = useMemo(() => {
      if (!buffer) return [];
      const x = buffer.getChannelData(0),
        step = Math.ceil(x.length / 110);
      return Array.from({ length: 110 }, (_, i) => {
        let peak = 0;
        for (let k = i * step; k < Math.min(x.length, (i + 1) * step); k++)
          peak = Math.max(peak, Math.abs(x[k]));
        return Math.max(4, Math.sqrt(peak) * 100);
      });
    }, [buffer]);
    if (!buffer) return <p role="status">{error || "Preparing audio…"}</p>;
    const current = selection ||
      cues[0] || {
        start: 0,
        end: duration,
        origin: "Full clip · select a range",
      };
    const { start, end } = current;
    const left = Math.max(0, start - (context ? 0.25 : 0)),
      right = Math.min(duration, end + (context ? 0.25 : 0));
    function choose(c) {
      stop();
      mark("");
      set(c);
      ext(false);
    }
    function word(w) {
      if (extend) {
        const a = Math.min(start, w.start),
          b = Math.max(end, w.end);
        choose({ start: a, end: b, origin: "Reviewer selection" });
      } else choose({ ...w, origin: "Saaras word times" });
    }
    function replay() {
      if (playing) {
        stop();
        return;
      }
      const p = player.current;
      document.querySelectorAll("audio").forEach((a) => {
        if (a !== p) a.pause();
      });
      URL.revokeObjectURL(url.current);
      url.current = URL.createObjectURL(
        new Blob([cutWav(buffer, left, right)], { type: "audio/wav" }),
      );
      p.src = url.current;
      p.defaultPlaybackRate = speed;
      p.playbackRate = speed;
      fail("");
      p.play().catch((e) => {
        if (e.name !== "AbortError")
          fail("Playback failed. Select another range and retry.");
      });
    }
    function exportReview() {
      const a = document.createElement("a");
      a.download = "awaaz-segment.json";
      a.href = URL.createObjectURL(
        new Blob(
          [
            JSON.stringify(
              {
                schema: "awaaz-segment-v1",
                startSeconds: start,
                endSeconds: end,
                clipSeconds: duration,
                timing: current.origin,
                review: note || "Unreviewed",
                contextSeconds: context ? 0.25 : 0,
              },
              null,
              2,
            ),
          ],
          { type: "application/json" },
        ),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }
    const saved =
      created && cues[0]?.origin === "Manually marked" ? cues[0] : null;
    return (
      <div className="seg">
        <div className="segHead">
          <strong>Segment replay</strong>
          <span>{current.origin}</span>
        </div>
        {script && <p>Script · {script}</p>}
        {tokens.some((x) => x.start != null) ? (
          <>
            <p>
              Tap any timed word. Use Extend to include a second word and
              everything between.
            </p>
            <div className="segText">
              {tokens.map((w, i) =>
                w.start == null ? (
                  <span key={i}>{w.text} </span>
                ) : (
                  <button
                    key={i}
                    title={stamp(w.start) + " – " + stamp(w.end)}
                    aria-pressed={w.start < end && w.end > start}
                    onClick={() => word(w)}
                  >
                    {w.text}
                  </button>
                ),
              )}
            </div>
            <button aria-pressed={extend} onClick={() => ext(!extend)}>
              {extend ? "Choose end word" : "Extend selection"}
            </button>
          </>
        ) : saved ? (
          <p>
            {transcript.substring(0, transcript.indexOf(saved.text))}
            {start === saved.start && end === saved.end ? (
              <mark>{saved.text}</mark>
            ) : (
              saved.text
            )}
            {transcript.slice(
              transcript.indexOf(saved.text) + saved.text.length,
            )}
          </p>
        ) : (
          <p>No word timestamps. Set the range by ear below.</p>
        )}
        {cues.length > 0 && (
          <div className="segChoices">
            {cues.map((c, i) => (
              <button
                key={i}
                aria-pressed={start === c.start && end === c.end}
                onClick={() => choose(c)}
              >
                {c.text} · {stamp(c.start)}
              </button>
            ))}
          </div>
        )}
        <div className="segWave" aria-hidden="true">
          {bars.map((v, i) => (
            <i key={i} style={{ height: v + "%" }} />
          ))}
          <div
            style={{
              left: (start / duration) * 100 + "%",
              width: ((end - start) / duration) * 100 + "%",
            }}
          />
          {cursor != null && (
            <b style={{ left: (cursor / duration) * 100 + "%" }} />
          )}
        </div>
        <div className="segHead">
          <strong>
            {stamp(start)} – {stamp(end)}
          </strong>
          <span>{(end - start).toFixed(2)} s</span>
        </div>
        <div className="segChoices">
          <button className="segPlay" onClick={replay}>
            {playing ? "Stop segment" : "Replay segment"}
          </button>
          <select
            aria-label="Segment speed"
            value={speed}
            onChange={(e) => {
              rate(+e.target.value);
              player.current.playbackRate = +e.target.value;
            }}
          >
            {[0.5, 0.75, 1, 1.25].map((x) => (
              <option key={x} value={x}>
                {x}×
              </option>
            ))}
          </select>
          <button aria-pressed={loop} onClick={() => repeat(!loop)}>
            Loop
          </button>
          <button
            aria-pressed={context}
            onClick={() => {
              stop();
              pad(!context);
            }}
          >
            ±0.25 s context
          </button>
        </div>
        <audio
          ref={player}
          loop={loop}
          onPlay={() => run(true)}
          onPause={() => {
            run(false);
            move(null);
          }}
          onTimeUpdate={(e) => {
            if (!e.target.paused) move(left + e.target.currentTime);
          }}
        />
        {error && <p role="alert">{error}</p>}
        <details open={!cues.length ? true : undefined}>
          <summary>Adjust boundaries and review</summary>
          {["start", "end"].map((k) => (
            <label key={k}>
              {k === "start" ? "Start" : "End"} · {stamp(current[k])}
              <input
                type="range"
                min={0}
                max={duration}
                step={0.001}
                value={current[k]}
                onChange={(e) => {
                  const n = +e.target.value;
                  choose({
                    start: k === "start" ? Math.min(n, end - 0.001) : start,
                    end: k === "end" ? Math.max(n, start + 0.001) : end,
                    origin: "Reviewer selection",
                  });
                }}
              />
            </label>
          ))}
          <button onClick={reset}>Reset range</button>
          <p>
            Compare the sound with the intended script and transcript. Timing is
            approximate. A mismatch alone cannot identify the cause.
          </p>
          <select
            aria-label="Listening verdict"
            value={note}
            onChange={(e) => mark(e.target.value)}
          >
            <option value="">Unreviewed</option>
            {[
              "Both sound and transcript match",
              "Audio matches, transcript differs",
              "Audio differs from script",
              "Unclear · needs another listener",
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <button onClick={exportReview}>Export range and verdict</button>
          <p>
            Includes times and verdict only. Attach the matching recording
            separately if permitted.
          </p>
        </details>
      </div>
    );
  };
}
