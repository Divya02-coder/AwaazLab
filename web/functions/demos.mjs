import { getStore } from "@netlify/blobs";
import { demos } from "../cases.js";
import { compare } from "../data.js";
import sarvam from "./sarvam.mjs";
export const config = { path: "/api/demos" };
const reply = (v, status = 200) =>
  Response.json(v, { status, headers: { "cache-control": "no-store" } });
export default async function handle(req) {
  try {
    return await run(
      req,
      getStore({ name: "voice-comma-v1", consistency: "strong" }),
    );
  } catch {
    return reply({ error: "Library storage unavailable. Retry shortly." }, 503);
  }
}
export async function run(req, store) {
  const code = new URL(req.url).searchParams.get("clip");
  const item = demos.find((x) => x.code === code);
  if (req.method === "GET" && !code) {
    const { blobs } = await store.list();
    return reply({
      available: demos
        .filter((x) => blobs.some((b) => b.key === x.code))
        .map((x) => x.code),
    });
  }
  if (!item) return reply({ error: "Unknown test." }, 404);
  const read = () => store.get(item.code, { type: "json" });
  if (req.method === "GET") {
    const saved = await read();
    return saved
      ? reply(saved)
      : reply({ error: "No published take yet." }, 404);
  }
  if (
    req.method !== "POST" ||
    req.headers.get("x-publish") !== "public-synthetic-pair-v1"
  )
    return reply({ error: "Confirm public release." }, 403);
  const key = req.headers.get("x-lab-key");
  if (!key) return reply({ error: "Connect Sarvam first." }, 401);
  const saved = await read();
  if (saved) return reply(saved);
  // Only provider outputs for fixed scripts can be stored. Never take audio or text from the client.
  const call = (route, body) =>
    sarvam(
      new Request("https://lab.invalid/api/" + route, {
        method: "POST",
        headers: { "content-type": "application/json", "x-lab-key": key },
        body: JSON.stringify({ ...body, lang: item.lang }),
      }),
    );
  const start = Date.now();
  const tts = await call("voice", { speaker: item.speaker, text: item.script });
  if (!tts.ok) return tts;
  const { audio } = await tts.json();
  if (!audio?.startsWith("UklGR") || audio.length > 1100000)
    return reply({ error: "Unexpected WAV response." }, 502);
  const ttsMs = Date.now() - start;
  const stt = await call("listen", { audio });
  if (!stt.ok) return stt;
  const { transcript, words } = await stt.json();
  if (!transcript?.trim())
    return reply({ error: "Empty transcript. No take published." }, 502);
  const record = {
    ...item,
    audio,
    transcript,
    ...(words ? { words } : {}),
    created: new Date().toISOString(),
    ttsMs,
    sttMs: Date.now() - start - ttsMs,
    settings: {
      voice: "Sarvam’s latest TTS model",
      tone: "Plain",
      sampleRate: 16000,
      asr: "saaras:v4",
      mode: "codemix",
    },
    result: compare(item.script, transcript),
  };
  const { modified } = await store.setJSON(item.code, record, {
    onlyIfNew: true,
  });
  return reply(modified ? record : await read());
}
