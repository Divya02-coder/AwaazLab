import { compare, languages } from "./data.js";
export async function runTrial(item, second, api, update, secondVoice = null) {
  const rows = [];
  const { i, tone, script } = item,
    lang = languages[i][1];
  if (secondVoice && (second !== script || item.speaker === secondVoice))
    throw Error("Use distinct speakers and identical text.");
  for (const [text, speaker] of [
    [script, item.speaker],
    [second, secondVoice || item.speaker],
  ]) {
    const input = (tone === "Plain" ? "" : "<" + tone + ">") + text;
    const t = await api("voice", { lang, text: input, speaker });
    const row = {
      script: text,
      input,
      lang,
      speaker,
      tone,
      audio: t.audio,
      ttsMs: t.ms,
      ttsId: t.id,
      warnings: t.warnings,
      created: new Date().toISOString(),
    };
    rows.push(row);
    update([...rows]);
    const s = await api("listen", { lang, audio: t.audio });
    if (!s.transcript?.trim())
      throw Error("Empty transcript. Listen to the recording and retry.");
    rows[rows.length - 1] = {
      ...row,
      transcript: s.transcript,
      sttMs: s.ms,
      sttId: s.id,
      result: compare(text, s.transcript),
      againstOriginal: compare(script, s.transcript),
    };
    update([...rows]);
  }
  return rows;
}
export function outcome(rows) {
  if (rows.length !== 2 || rows.some((r) => !r.againstOriginal))
    return "Incomplete pair. Only completed requests are shown.";
  const [a, b] = rows.map((r) => r.againstOriginal);
  const alert = (r) => r.flag || r.wording;
  if (alert(a) && !alert(b))
    return "Only A triggered a check. Replay B to verify the amount before choosing a take.";
  if (!alert(a) && alert(b))
    return "Only B triggered a check. Keep A for review and inspect the second take.";
  if (alert(a) && alert(b))
    return "Both need review. Compare each recording with the original amount and status.";
  return "No amount or status flag against the original. Confirm both by ear before choosing.";
}
export function mix(samples, snr) {
  let seed = 137,
    energy = 0,
    nPower = 0,
    peak = 0;
  const noise = Float32Array.from(samples, (x) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const v = seed / 2147483648 - 1;
    energy += x * x;
    nPower += v * v;
    return v;
  });
  if (!energy) throw Error("Silent audio.");
  const gain = Math.sqrt(energy / nPower) * 10 ** (-snr / 20);
  const combined = samples.map((x, i) => {
    const y = x + gain * noise[i];
    peak = Math.max(peak, Math.abs(y));
    return y;
  });
  const scale = Math.min(1, 0.98 / peak);
  return combined.map((y) => y * scale);
}
