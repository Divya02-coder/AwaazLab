import { compare, strip } from "./data.js";
import { batch } from "./batch.js";

export const sample = [
  [
    "Refund amount",
    "Your refund of ₹1,500 was received.",
    "Your refund of ₹1,500 was received.",
    "Your refund of ₹15,000 was received.",
  ],
  [
    "Hindi payment",
    "आपका ₹1,500 का payment सफल हो गया है।",
    "आपका ₹1,500 का payment सफल हो गया है।",
    "आपका ₹1,500 का payment असफल हो गया है।",
  ],
  [
    "Test code",
    "Your code is 004821.",
    "Your code is 4821.",
    "Your code is 004821.",
  ],
  [
    "Marathi deposit",
    "तुमच्या खात्यात ₹१,५०० जमा झाले आहेत.",
    "तुमच्या खात्यात ₹१५,००० जमा झाले आहेत.",
    "तुमच्या खात्यात ₹१५,००० जमा झाले आहेत.",
  ],
  [
    "Formatting",
    "Your payment of ₹1,500 was received.",
    "Your payment of ₹1,500 was received.",
    "Your payment of one thousand five hundred rupees was received.",
  ],
  [
    "Timing",
    "Your refund is due today.",
    "Your refund is due today.",
    "Your refund is due tomorrow.",
  ],
];
export function align(a, b) {
  const old = batch(a),
    next = batch(b);
  if (old.length !== next.length)
    throw Error("Row counts differ. Include the same scripts in both files.");
  const map = new Map(old.map((r) => [r.script, r.transcript]));
  if (map.size !== old.length)
    throw Error("Use unique reference scripts in the baseline.");
  return next.map(({ row, script, transcript }) => {
    if (!map.has(script))
      throw Error(
        "Missing or repeated reference at candidate row " +
          row +
          ". Check both CSV files.",
      );
    const previous = map.get(script);
    map.delete(script);
    return ["Candidate row " + row, script, previous, transcript];
  });
}
// Only normalize a complete, well-formed rupee value. Keep codes and decimals literal.
function moneyText(text) {
  return text
    .normalize("NFC")
    .trim()
    .replace(/₹[ \t]*([\p{Nd},]+)(?![\p{Nd},]|\.\p{Nd})/gu, (all, num) => {
      const digits = num.replace(/[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯]/g, (c) =>
        String((c.charCodeAt(0) % 16) - 6),
      );
      if (!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})$/.test(digits))
        return all;
      return "₹" + digits.replaceAll(",", "");
    });
}
export function inspectText(script, take) {
  if (
    [script, take].some(
      (x) => typeof x !== "string" || !strip(x) || x.length > 500,
    )
  )
    throw Error("Each text needs 1–500 characters.");
  const r = compare(script, take),
    reasons = [];
  if (r.flag) reasons.push("Digits");
  if (r.wording) reasons.push("Status or negation");
  const tokens = (s, re) =>
    JSON.stringify(
      s
        .normalize("NFC")
        .toLowerCase()
        .match(re)
        ?.map((v) => v.trim().replaceAll(".", "")) || [],
    );
  for (const [label, rule] of [
    [
      "Payment direction",
      /(?<![\p{L}\p{M}])(?:credit(?:ed)?|debit(?:ed)?|जमा|निकासी|वजा|कपात)(?![\p{L}\p{M}])/gu,
    ],
    [
      "Time or deadline",
      /(?<![\p{L}\p{M}])(?:today|tomorrow|yesterday|आज|उद्या|काल|कल)(?![\p{L}\p{M}])/gu,
    ],
    ["Clock period", /(?<=\d)[ \t]*[ap]\.?m(?![a-z])/gu],
    [
      "Scale or currency",
      /(?:[₹$€£%]|(?<![\p{L}\p{M}])(?:lakh|crore|million|thousand|लाख|करोड़|कोटी)(?![\p{L}\p{M}]))/gu,
    ],
  ])
    if (!r.amountAlias && tokens(strip(script), rule) !== tokens(take, rule))
      reasons.push(label);
  if (
    !reasons.length &&
    !r.amountAlias &&
    moneyText(strip(script)) !== moneyText(take)
  )
    reasons.push("Other wording or formatting");
  return {
    level: !reasons.length
      ? 0
      : reasons[0] === "Other wording or formatting"
        ? 1
        : 2,
    reasons,
    wer: r.wer,
    alias: !!r.amountAlias,
    currencyFormat:
      !reasons.length &&
      !r.amountAlias &&
      strip(script).normalize("NFC").trim() !== take.normalize("NFC").trim(),
  };
}
export function evaluate(rows) {
  if (!rows.length || rows.length > 100) throw Error("Use 1–100 cases.");
  const cases = rows.map(([label, script, before, after], i) => {
    const old = inspectText(script, before),
      next = inspectText(script, after);
    const change = !next.level
      ? old.level
        ? "Resolved"
        : "Clear"
      : !old.level
        ? "New"
        : next.level > old.level
          ? "Worse"
          : next.level < old.level
            ? "Improved"
            : before === after
              ? "Persistent"
              : "Changed";
    return { row: i + 1, old, next, change };
  });
  const critical = cases.filter((x) => x.next.level === 2).length,
    review = cases.filter((x) => x.next.level === 1).length;
  return {
    schema: "awaaz-release-v1",
    decision: critical ? "Hold" : review ? "Review" : "No text alerts",
    critical,
    review,
    newIssues: cases.filter((x) => ["New", "Worse"].includes(x.change)).length,
    resolved: cases.filter((x) => x.change === "Resolved").length,
    cases,
  };
}
export function brief(r, source) {
  return [
    "# AwaazLab | Voice release review",
    "Source group: " + source,
    "Decision: " + r.decision,
    "The following rows are text checks only. No recording was evaluated by these rules.",
    "In Sarvam Cowork, prepare a QA handoff. Keep the decision unchanged. List new or worse cases first, then remaining alerts and resolved cases. Cite row numbers. For each alert propose one listening check and an owner role. Never infer customer details or declare a model failure.",
    "",
    "| Row | Change | Previous flags | Current flags |",
    "|---|---|---|---|",
    ...r.cases.map(
      (c) =>
        "| " +
        [
          c.row,
          c.change,
          c.old.reasons.join(", ") || "None",
          c.next.reasons.join(", ") || "None",
        ].join(" | ") +
        " |",
    ),
  ].join("\n");
}
export function subtitles(s) {
  if (!s || s.length > 250000) throw Error("Choose an SRT under 250 KB.");
  const parts = s
    .replace(/^\uFEFF/, "")
    .trim()
    .replace(/\r\n?/g, "\n")
    .split(/\n[ \t]*\n/);
  if (parts.length > 500) throw Error("Use up to 500 cues.");
  return parts.map((part, i) => {
    const lines = part.split("\n");
    if (/^\d+$/.test(lines[0])) lines.shift();
    const time = lines.shift(),
      text = lines
        .join(" ")
        .replace(/<\/?[ibu]>/gi, "")
        .trim();
    if (
      !/^\d+:\d\d:\d\d[,.]\d{3}\s+-->\s+\d+:\d\d:\d\d[,.]\d{3}/.test(time) ||
      !text
    )
      throw Error("Check SRT cue " + (i + 1));
    return { label: "Cue " + (i + 1) + " · " + time.split(/\s/)[0], text };
  });
}
