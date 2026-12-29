import assert from "node:assert/strict";
import { compare, languages, statusSample } from "./data.js";
import handler, { config } from "./functions/sarvam.mjs";
import fs from "node:fs";
for (const [i, row] of languages.entries()) {
  const risk = compare(row[6], statusSample(i));
  assert.equal(risk.flag, false);
  assert.ok(risk.wording?.before.length && risk.wording?.after.length, row[0]);
  assert.equal(compare(row[6], row[6]).wording, null);
  assert.equal(compare(row[3], "1500").flag, false);
  assert.equal(compare(row[4], "4821").flag, true);
  assert.equal(compare(row[5], "9").flag, true);
}
assert.ok(
  compare("Payment was not successful", "Payment was successful").wording,
);
assert.ok(compare("पैसे जमा झाले नाहीत", "पैसे जमा झाले").wording);
assert.equal(compare("APPROVED!", "approved").wording, null);
assert.equal(compare("note", "notebook").wording, null);
assert.equal(compare("₹1,500", "₹१५००").wer, 0);
assert.equal(compare("₹1,500", "₹15,000").flag, true);
assert.equal(compare("Pay 2.50", "Pay 2.05").flag, true);
for (const route of ["/", "/app.js", "/style.css"]) {
  const body = fs.readFileSync(
    "dist" + (route === "/" ? "/index.html" : route),
    "utf8",
  );
  assert.ok(body.length);
  if (route === "/app.js") new Function(body);
}
let requests = 0;
globalThis.fetch = async (url, init) => {
  assert.ok(url.startsWith("https://api.sarvam.ai/"));
  assert.equal(init.headers["api-subscription-key"], "fixture");
  requests++;
  return Response.json({
    transcript: "hello",
    translated_text: "hi",
    audios: ["test"],
    choices: [{ message: { content: '{"note":"test","tone":"Plain"}' } }],
  });
};
for (const route of ["listen", "voice", "translate", "investigate", "plan"]) {
  assert.ok(config.path.includes("/api/" + route));
  const run = (key) =>
    handler(
      new Request("https://lab.test/api/" + route, {
        method: "POST",
        headers: { "content-type": "application/json", "x-lab-key": key },
        body: JSON.stringify({
          text: "test",
          lang: "en-IN",
          speaker: "test",
          source: "mr-IN",
          audio: "UklGRg==",
        }),
      }),
    );
  assert.equal((await run("")).status, 401);
  const r = await run("fixture");
  assert.equal(r.status, 200);
  assert.ok(!(await r.text()).includes("fixture"));
}
assert.equal(requests, 5);
console.log(
  "11 languages with status changes and controls, digit and wording tests, page assets and five mock routes passed",
);
import { run } from "./functions/demos.mjs";
import { demos } from "./cases.js";
const records = new Map();
const store = {
  list: async () => ({ blobs: [...records.keys()].map((key) => ({ key })) }),
  get: (k) => records.get(k),
  setJSON: (k, v, opt) => {
    assert.ok(opt.onlyIfNew);
    records.set(k, v);
    return { modified: true };
  },
};
const hit = (method = "GET", code = "", headers = {}) =>
  run(
    new Request("https://lab.test/api/demos" + (code ? "?clip=" + code : ""), {
      method,
      headers,
    }),
    store,
  );
const auth = {
  "x-lab-key": "secret-test",
  "x-publish": "public-synthetic-pair-v1",
};
assert.equal((await hit("POST", "en-IN-0")).status, 403);
assert.equal(
  (await hit("POST", "en-IN-0", { "x-publish": auth["x-publish"] })).status,
  401,
);
assert.equal((await hit("POST", "no", auth)).status, 404);
assert.deepEqual((await (await hit()).json()).available, []);
let count = 0;
globalThis.fetch = async (url, init) => {
  count++;
  if (url.endsWith("/text-to-speech"))
    return Response.json({ audios: ["UklGRg=="] });
  if (url.endsWith("/text-lid"))
    return Response.json({ language_code: "hi-IN", script_code: "Deva" });
  if (url.endsWith("/transliterate"))
    return Response.json({ transliterated_text: "namaste" });
  return Response.json({
    transcript: init.body.get("mode") === "translate" ? "hello" : "₹1,500",
  });
};
for (const x of demos) {
  const o = await (await hit("POST", x.code, auth)).json();
  assert.equal(o.script, x.script);
  assert.equal(o.result.flag, false);
  assert.ok(!JSON.stringify(o).includes("secret-test"));
  assert.deepEqual(await (await hit("GET", x.code)).json(), o);
  await hit("POST", x.code, auth);
}
assert.equal(count, 12);
for (const [route, field, expected] of [
  ["identify", "language", "hi-IN"],
  ["romanize", "text", "namaste"],
  ["english", "transcript", "hello"],
]) {
  const r = await handler(
    new Request("https://lab.test/api/" + route, {
      method: "POST",
      headers: { ...auth, "content-type": "application/json" },
      body: JSON.stringify({ lang: "hi-IN", text: "नमस्ते", audio: "UklGRg==" }),
    }),
  );
  assert.equal((await r.json())[field], expected);
}
console.log(
  "Demo publishing, replay, duplicate protection and three language routes passed with mocks",
);
import { rewrite } from "./amounts.js";
import { runTrial, outcome, mix } from "./trials.js";
import { batch } from "./batch.js";
for (const [i, d] of languages.slice(0, 3).entries()) {
  for (const amount of ["₹१,५००", "₹1500", "₹15,000", "₹1,50,000"]) {
    const s = "Pay " + amount;
    assert.equal(compare(s, rewrite(s, i)).flag, false);
    assert.equal(compare(rewrite(s, i), s).flag, false);
  }
}
assert.equal(
  compare(
    "आपका ₹1,500 का payment सफल हो गया है।",
    "आपका एक हज़ार पाँच सौ रुपये का payment सफल हो गया है।",
  ).amountAlias,
  "1500",
);
assert.equal(compare("Pay ₹1,500", "Pay fifteen thousand rupees").flag, true);
assert.equal(
  compare("Pay ₹1,500", "Do not pay one thousand five hundred rupees").flag,
  true,
);
assert.equal(rewrite("₹1,500.50", 0), null);
assert.equal(rewrite("₹1500 and ₹15000", 0), null);
assert.equal(rewrite("004821", 0), null);
assert.equal(
  batch(
    'script,transcript\n"₹1,500",₹15000\n"₹1,500","one thousand five hundred rupees"',
  )[1].result.amountAlias,
  "1500",
);
assert.throws(() => batch('script,transcript\n"hi",'));
assert.throws(() => batch('script,transcript\n"hi,test'));
assert.throws(() => batch("script,transcript\n" + "a,b\n".repeat(101)));
const signal = Float32Array.from(
  { length: 10000 },
  (_, i) => 0.1 * Math.sin(i * 0.01),
);
const noisy = mix(signal, 10);
assert.deepEqual(noisy, mix(signal, 10));
const energy = (xs) => xs.reduce((a, b) => a + b * b, 0);
assert.ok(
  Math.abs(
    10 *
      Math.log10(energy(signal) / energy(noisy.map((v, i) => v - signal[i]))) -
      10,
  ) < 0.01,
);
const params = { script: "Pay ₹1,500", i: 0, speaker: "test", tone: "Plain" };
const calls = [];
const results = await runTrial(
  params,
  rewrite(params.script, 0),
  async (route, payload) => {
    calls.push(route);
    return route === "voice"
      ? { audio: payload.text }
      : { transcript: calls.length === 2 ? "Pay ₹15,000" : payload.audio };
  },
  () => {},
);
assert.deepEqual(calls, ["voice", "listen", "voice", "listen"]);
assert.match(outcome(results), /Only A/);
assert.match(outcome(results.slice(0, 1)), /Incomplete/);
console.log(
  "Amount equivalence, counterexamples, CSV, 10 dB noise and paired retests passed",
);
import { speakerFor, validVoice, stress } from "./voices.js";
import { summarize } from "./reviews.js";
for (const [i, l] of languages.entries()) {
  assert.equal(speakerFor(i, null), l[2]);
  assert.equal(speakerFor(i, "pinned_voice"), "pinned_voice");
}
assert.equal(validVoice(" "), false);
const pairCalls = [];
await runTrial(
  params,
  params.script,
  async (route, data) => {
    if (route === "voice") pairCalls.push(data);
    return { audio: "wav", transcript: params.script };
  },
  () => {},
  "another_voice",
);
assert.deepEqual(pairCalls[1], { ...pairCalls[0], speaker: "another_voice" });
await assert.rejects(runTrial(params, "changed", null, null, "other"));
for (let i = 0; i < 3; i++) assert.ok(rewrite(stress[0][i + 1], i));
const clips = {
  "en-IN-0": { created: "a", code: "en-IN-0", variant: 0 },
  "en-IN-1": { created: "b", code: "en-IN-1", variant: 1 },
};
const feedback = {
  schema: "awaaz-listening-v1",
  response: "0".repeat(36),
  language: "en-IN",
  takes: Object.values(clips).map((o) => ({
    ...o,
    played: true,
    heard: o.variant ? "Unclear" : "₹1,500",
  })),
};
const stats = summarize(
  [feedback, feedback, {}, null, { ...feedback, takes: [] }],
  clips,
);
assert.deepEqual([stats.accepted, stats.duplicates, stats.rejected], [1, 1, 3]);
assert.equal(stats.rows[0].matched, 1);
assert.equal(stats.rows[1].unclear, 1);
console.log(
  "Speaker pin, controlled voice comparison and listener aggregation passed",
);

const modelRequest = (action, body = {}, key = "fixture") =>
  handler(
    new Request("https://lab.test/api/" + action, {
      method: "POST",
      headers: { "content-type": "application/json", "x-lab-key": key },
      body: JSON.stringify({ lang: "en-IN", ...body }),
    }),
  );
const pairText = { text: "Pay ₹1,500", transcript: "Pay ₹15,000" };
for (const route of ["prism", "second", "dictate", "notice"]) {
  assert(config.path.includes("/api/" + route));
  assert.equal((await modelRequest(route, {}, "")).status, 401);
}
assert.equal((await modelRequest("prism")).status, 400);
assert.equal(
  (await modelRequest("notice", { job: "../not-a-job" })).status,
  400,
);
assert.equal((await modelRequest("notice", { image: "invalid" })).status, 400);
assert.equal((await modelRequest("dictate", { audio: "invalid" })).status, 400);
const answer = {
  choice: "changed",
  probabilities: { changed: 0.89, preserved: 0.11 },
};
globalThis.fetch = async (url, { body, headers }) => {
  assert.equal(headers["api-subscription-key"], "fixture");
  const path = new URL(url).pathname;
  if (path === "/v2/dictate") {
    assert(body.get("file"));
    assert.equal(body.get("language_code"), "en-IN");
    assert(!body.has("mode"));
    return Response.json({
      transcript: "Pay fifteen hundred",
      text: "Pay 1500",
      degraded: null,
    });
  }
  if (path === "/v2/systemone") {
    const p = JSON.parse(body);
    assert.equal(p.model, "sarvam-prism");
    assert(
      p.questions.outcome.criteria.absent &&
        p.questions.numbers.criteria.changed,
    );
    return Response.json({ answers: { numbers: answer, outcome: answer } });
  }
  if (path === "/v2/chat/completions") {
    assert.equal(JSON.parse(body).model, "gemma4");
    return Response.json({
      choices: [{ message: { content: "Replay amount" } }],
    });
  }
  if (path === "/doc-ai/v1/job/parse") {
    assert(body.get("file"));
    assert.equal(body.get("model"), "sarvam-vision-v1");
    return Response.json({ job_id: "abcdefgh" });
  }
  if (path === "/doc-ai/v1/job/abcdefgh/status")
    return Response.json({ status: "completed" });
  if (path === "/doc-ai/v1/job/abcdefgh/results")
    return Response.json({
      documents: [
        { pages: [{ blocks: [{ text: "Payment" }, { text: "received" }] }] },
      ],
    });
  throw Error("unexpected route");
};
const modelJSON = async (...args) => (await modelRequest(...args)).json();
assert.equal(
  (await modelJSON("prism", pairText)).results.numbers.probability,
  0.89,
);
assert.equal((await modelJSON("second", pairText)).note, "Replay amount");
assert.equal(
  (await modelJSON("dictate", { audio: "UklGRg==" })).edited,
  "Pay 1500",
);
const parsed = await modelJSON("notice", { image: "iVBORw0KGgo=" });
assert.equal(parsed.job, "abcdefgh");
assert.equal((await modelJSON("notice", parsed)).text, "Payment\nreceived");
globalThis.fetch = async () => Response.json({ status: "pending" });
assert.equal((await modelJSON("notice", parsed)).pending, true);
assert.equal((await modelRequest("prism", pairText)).status, 502);
globalThis.fetch = async () => Response.json({ status: "partially_completed" });
assert.equal((await modelJSON("notice", parsed)).failed, true);
console.log(
  "Prism, Dictate, Token Factory and Document AI mocked contract checks passed",
);
await import("./release.test.mjs");

import { validWords, findCues, cutWav, savedCue, stamp } from "./segments.js";
const timings = [
  { text: "Pay", start: 0, end: 0.3 },
  { text: "one", start: 0.4, end: 0.54 },
  { text: "thousand", start: 0.56, end: 0.85 },
  { text: "rupees", start: 0.87, end: 1.1 },
  { text: "code", start: 1.3, end: 1.6 },
  { text: "004821", start: 1.7, end: 2.4 },
  { text: "five", start: null, end: null },
  { text: "₹२,५००", start: 2.6, end: 3 },
];
const cues = findCues(validWords(timings, 3));
assert.deepEqual(
  cues.map((x) => [x.text, x.start, x.end]),
  [
    ["one thousand rupees", 0.4, 1.1],
    ["004821", 1.7, 2.4],
    ["₹२,५००", 2.6, 3],
  ],
);
assert.equal(
  findCues(
    validWords(
      [
        { text: "1", start: null, end: 0.4 },
        { text: "3", start: 0.3, end: 5 },
      ],
      1,
    ),
  ).length,
  0,
);
assert.equal(savedCue("new", "₹1500", 5), null);
assert.equal(stamp(61.125), "01:01.125");
const pcm = new Float32Array(32000);
pcm[8000] = 0.5;
pcm[16000] = 1;
const bytes = cutWav(
  { sampleRate: 16000, length: 32000, getChannelData: () => pcm },
  0.5,
  1,
);
assert.equal(bytes.byteLength, 16044);
assert.equal(new DataView(bytes).getInt16(44, true), 16384);
assert.throws(() => cutWav({ sampleRate: 16000, length: 32000 }, 1, 0.2));
globalThis.fetch = async (url, { body }) => {
  assert.equal(body.get("timestamp_granularity"), "word");
  return Response.json({
    transcript: "Pay one thousand rupees",
    words: timings,
  });
};
assert.deepEqual(
  (await modelJSON("listen", { audio: "UklGRg==" })).words,
  timings,
);
console.log(
  "Word timestamps, multiple spans, missing times, leading zeros and WAV sample boundaries passed",
);
import { controls, clipCache } from "./controls.js";
const allControls = demos.flatMap((d) => controls(d.script));
assert.equal(allControls.length, 24);
assert.equal(allControls.filter((x) => x.check.level === 2).length, 18);
assert(allControls.every((x) => x.matched));
assert.equal(allControls[2].value, "$1,500");
assert(allControls[2].altered.includes("$1,500"));
let callsToCache = 0;
const cached = clipCache(async (code) => {
  callsToCache++;
  if (callsToCache === 1) throw Error("temporary");
  return { ...demos[0], audio: "data", transcript: "saved" };
}, demos);
await assert.rejects(cached(demos[0].code));
await Promise.all([cached(demos[0].code), cached(demos[0].code)]);
assert.equal(callsToCache, 2);
console.log("24 payment controls, clip retry and request deduplication passed");

const { listeningSummary } = await import("./controls.js");
const items = ["a", "b", "c", "d"].map((code) => ({ code }));
const pending = listeningSummary(items, { a: "invalid", e: "Matches" });
assert.equal(pending.pending, 4);
assert.equal(pending.clips[0].verdict, null);
const mixed = listeningSummary(items, {
  a: "Unclear",
  b: "Different",
  c: "Matches",
});
assert.deepEqual([mixed.flagged, mixed.pending, mixed.reviewed], [2, 1, 3]);
assert.equal(listeningSummary(items, { a: "Matches" }).flagged, 0);
console.log("Listener decisions, pending clips and follow-up counts passed");
