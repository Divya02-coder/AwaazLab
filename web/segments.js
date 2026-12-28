// Hand-marked from the six published takes only. Never transfer a cue to a new take.
const cues = {
  "2026-12-27T05:42:15.388Z": [0.81, 2.92, "one thousand five hundred rupees"],
  "2026-12-27T05:42:12.842Z": [0.79, 2.56, "one thousand five hundred rupees"],
  "2026-12-27T05:41:50.990Z": [0.5, 1.79, "एक हज़ार पाँच सौ रुपये"],
  "2026-12-27T05:41:53.785Z": [0.45, 1.84, "एक हज़ार पाँच सौ रुपये"],
  "2026-12-27T05:42:01.962Z": [0.89, 2.29, "₹1500"],
  "2026-12-27T05:42:04.653Z": [1.01, 2.49, "₹1500"],
};
export function savedCue(created, transcript, duration) {
  const c = cues[created];
  if (!c || !transcript.includes(c[2]) || duration < c[1]) return null;
  return { start: c[0], end: c[1], text: c[2], origin: "Manually marked" };
}
export function validWords(words, duration) {
  if (!Array.isArray(words)) return [];
  let prev = -1;
  return words.map((w) => {
    const text = typeof w?.text === "string" ? w.text.trim() : "";
    const ok =
      text &&
      Number.isFinite(w.start) &&
      Number.isFinite(w.end) &&
      w.start >= 0 &&
      w.start >= prev &&
      w.start < w.end &&
      w.end <= duration + 0.03;
    if (!ok || w.start >= duration) return { text };
    prev = w.start;
    return { text, start: w.start, end: Math.min(duration, w.end) };
  });
}
const terms = new Set(
  "zero oh one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand lakh lakhs crore million rupee rupees paise रुपये रुपए रुपया पैसा पैसे शून्य एक दो दोन तीन चार पाँच पांच पाच छह सहा सात आठ नौ नऊ दस दहा पंद्रह पंधरा पंधराशे सौ शे पाचशे हज़ार हजार लाख करोड़ कोटी"
    .normalize("NFC")
    .split(" "),
);
function numeric(text) {
  const clean = text
    .normalize("NFC")
    .toLowerCase()
    .replace(/^[^\p{L}\p{M}\p{N}₹]+|[^\p{L}\p{M}\p{N}₹]+$/gu, "");
  return /\p{Nd}|₹/u.test(clean) || terms.has(clean);
}
export function findCues(words) {
  const spans = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w.start == null || !numeric(w.text)) continue;
    const first = i;
    while (i + 1 < words.length) {
      const n = words[i + 1];
      if (
        n.start == null ||
        !numeric(n.text) ||
        n.start - words[i].end > 0.7 ||
        /[.!?।,]$/u.test(words[i].text) ||
        (/₹/.test(n.text) && /\p{Nd}/u.test(words[i].text))
      )
        break;
      i++;
    }
    spans.push({
      start: w.start,
      end: words[i].end,
      text: words
        .slice(first, i + 1)
        .map((x) => x.text)
        .join(" "),
      origin: "Saaras word times",
    });
  }
  return spans;
}
export function stamp(time) {
  const ms = Math.round(time * 1000);
  return (
    String(Math.floor(ms / 60000)).padStart(2, "0") +
    ":" +
    ((ms % 60000) / 1000).toFixed(3).padStart(6, "0")
  );
}
// Render an independent WAV. The media element cannot play past the chosen end.
export function cutWav(buffer, start, end) {
  const hz = buffer.sampleRate,
    a = Math.max(0, Math.round(start * hz)),
    b = Math.min(buffer.length, Math.round(end * hz));
  if (!Number.isFinite(a + b) || b <= a) throw Error("Empty selection");
  const bytes = new ArrayBuffer(44 + 2 * (b - a)),
    v = new DataView(bytes),
    samples = buffer.getChannelData(0);
  function put(offset, s) {
    for (let i = 0; i < s.length; i++) v.setUint8(offset + i, s.charCodeAt(i));
  }
  put(0, "RIFF");
  put(8, "WAVEfmt ");
  put(36, "data");
  for (const [k, n] of [
    [4, bytes.byteLength - 8],
    [16, 16],
    [24, hz],
    [28, hz * 2],
    [40, bytes.byteLength - 44],
  ])
    v.setUint32(k, n, true);
  for (const [k, n] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    v.setUint16(k, n, true);
  for (let i = a; i < b; i++)
    v.setInt16(
      44 + (i - a) * 2,
      Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32768))),
      true,
    );
  return bytes;
}
