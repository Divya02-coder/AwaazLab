import { inspectText } from "./release.js";
export function controls(script) {
  const pattern = /₹(?:1,?500|१,?५००)(?!\p{Nd})/u;
  if (!pattern.test(script)) throw Error("Expected a 1500 rupee payment.");
  return [
    ["Extra zero", "₹15,000", 2],
    ["Missing zero", "₹150", 2],
    ["Currency swap", "$1,500", 2],
    ["Same value", script.includes("१") ? "₹1500" : "₹१,५००", 0],
  ].map(([name, value, expected]) => {
    const altered = script.replace(pattern, () => value);
    const check = inspectText(script, altered);
    return {
      name,
      value,
      altered,
      expected,
      check,
      matched: check.level === expected,
    };
  });
}
// Share only validated, immutable public recordings during this page visit.
export function clipCache(load, items) {
  const memory = new Map();
  return (code, key) => {
    const item = items.find((x) => x.code === code);
    if (!item || key) return load(code, key);
    if (!memory.has(code)) {
      const task = load(code)
        .then((clip) => {
          if (
            clip.code !== code ||
            clip.script !== item.script ||
            !clip.audio ||
            !clip.transcript
          )
            throw Error("Incomplete recording. Retry.");
          return clip;
        })
        .catch((err) => {
          memory.delete(code);
          throw err;
        });
      memory.set(code, task);
    }
    return memory.get(code);
  };
}

// Keep listener decisions independent of the four synthetic text edits.
export const decisions = ["Matches", "Unclear", "Different"];
export function listeningSummary(items, votes) {
  const clips = items.map(({ code }) => ({
    code,
    verdict: decisions.includes(votes[code]) ? votes[code] : null,
  }));
  const pending = clips.filter((c) => !c.verdict).length;
  const flagged = clips.filter(
    (c) => c.verdict && c.verdict !== "Matches",
  ).length;
  return { reviewed: clips.length - pending, pending, flagged, clips };
}
