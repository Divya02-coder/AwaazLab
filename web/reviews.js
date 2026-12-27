import { demos } from "./cases.js";
export const options = ["₹150", "₹1,500", "₹15,000", "Other", "Unclear"];
export function summarize(reports, clips) {
  const seen = new Set(),
    groups = {};
  let rejected = 0,
    duplicates = 0,
    accepted = 0;
  for (const r of reports) {
    const valid =
      r?.schema === "awaaz-listening-v1" &&
      typeof r.response === "string" &&
      r.response.length === 36 &&
      Array.isArray(r.takes) &&
      r.takes.length === 2 &&
      new Set(r.takes.map((t) => t?.code)).size === 2 &&
      r.takes.every(
        (t) =>
          t &&
          demos.some((d) => d.code === t.code && d.lang === r.language) &&
          clips[t.code]?.created === t.created &&
          t.created &&
          options.includes(t.heard) &&
          t.played === true,
      );
    if (!valid) {
      rejected++;
      continue;
    }
    if (seen.has(r.response)) {
      duplicates++;
      continue;
    }
    seen.add(r.response);
    accepted++;
    for (const t of r.takes) {
      const c = clips[t.code],
        row = (groups[c.code] ??= {
          clip: c.code,
          language: c.name,
          grouped: !c.variant,
          answers: 0,
          matched: 0,
          different: 0,
          unclear: 0,
        });
      row.answers++;
      if (t.heard === "₹1,500") row.matched++;
      else if (t.heard === "Unclear") row.unclear++;
      else row.different++;
    }
  }
  return {
    accepted,
    rejected,
    duplicates,
    rows: Object.values(groups).sort((a, b) => a.clip.localeCompare(b.clip)),
  };
}
