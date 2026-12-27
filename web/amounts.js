// Explicit, auditable aliases. Only collapse a phrase if the entire surrounding
// text also agrees. Never infer a value from arbitrary words, codes or decimals.
const amounts = [
  [
    "1500",
    ["one thousand five hundred rupees", "एक हज़ार पाँच सौ रुपये", "पंधराशे रुपये"],
    [
      "fifteen hundred rupees",
      "एक हजार पांच सौ रुपये",
      "एक हजार पाचशे रुपये",
      "एक हजार पाँच सौ रुपये",
    ],
  ],
  [
    "150000",
    ["one lakh fifty thousand rupees", "एक लाख पचास हज़ार रुपये", "दीड लाख रुपये"],
    ["one hundred fifty thousand rupees", "एक लाख पचास हजार रुपये"],
  ],
  [
    "15000",
    ["fifteen thousand rupees", "पंद्रह हज़ार रुपये", "पंधरा हजार रुपये"],
    ["पंद्रह हजार रुपये"],
  ],
];
const literal =
  /₹\s*(?:1,50,000|150,000|150000|15,000|15000|1,500|1500)(?![0-9]|[.,][0-9])/gu;
function canonical(text) {
  let s = text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 2406))
    .replace(/\s+/gu, " ")
    .trim()
    .replace(/[।.!?]$/u, "");
  const digits = [...s.matchAll(literal)];
  if (digits.length === 1) {
    const raw = digits[0][0],
      value = raw.replace(/\D/g, "");
    return { sentence: s.replace(raw, "₹" + value), value, form: "digits" };
  }
  for (const [value, base, other] of amounts)
    for (const phrase of [...base, ...other]) {
      const re = new RegExp(
        "(?<![\\p{L}\\p{M}0-9])" +
          phrase.normalize("NFC") +
          "(?![\\p{L}\\p{M}0-9])",
        "u",
      );
      if (re.test(s))
        return { sentence: s.replace(re, "₹" + value), value, form: "words" };
    }
}
export function equivalent(a, b) {
  const x = canonical(a),
    y = canonical(b);
  return x &&
    y &&
    x.form !== y.form &&
    x.sentence === y.sentence &&
    x.value === y.value
    ? x.value
    : null;
}
export function rewrite(text, i) {
  if (i < 0 || i > 2) return null;
  const normalized = text.replace(/[०-९]/g, (c) =>
    String(c.charCodeAt(0) - 2406),
  );
  const matches = [...normalized.matchAll(literal)];
  if (matches.length !== 1) return null;
  const { 0: raw, index } = matches[0],
    value = raw.replace(/\D/g, "");
  const alt =
    text.slice(0, index) +
    amounts.find((row) => row[0] === value)[1][i] +
    text.slice(index + raw.length);
  return equivalent(text, alt) ? alt : null;
}
