import assert from "node:assert/strict";
import { evaluate, sample, align, brief, subtitles } from "./release.js";
import { languages, statusSample } from "./data.js";
import sources from "./functions/sources.mjs";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const r = evaluate(sample);
assert.deepEqual([r.critical, r.review, r.newIssues, r.resolved], [4, 0, 3, 1]);
assert.equal(r.cases[4].next.alias, true);
assert.equal(r.cases[4].next.wer, 83.3);
assert(!JSON.stringify(r).includes("refund"));
assert(!brief(r, "Synthetic examples").includes("₹"));
for (const [i, row] of languages.entries()) {
  for (const [index, text, level] of [
    [3, row[3], 0],
    [4, row[4], 0],
    [6, statusSample(i), 2],
    [3, row[3] + " 99", 2],
    [6, row[6], 0],
  ]) {
    const ref = row[index];
    assert.equal(
      evaluate([["case", ref, ref, text]]).cases[0].next.level,
      level,
      row[0],
    );
  }
}
const csv = "script,transcript\nA,A\nB,B";
assert.equal(align(csv, "script,transcript\nB,B\nA,A")[0][2], "B");
for (const bad of ["A,A", "C,C\nB,B", "A,A\nA,A"])
  assert.throws(() => align(csv, "script,transcript\n" + bad));
assert.throws(() => subtitles("bad"));
assert.equal(
  subtitles("1\r\n00:00:01,000 --> 00:00:02,000\r\n<i>Paid</i>\r\n50")[0].text,
  "Paid 50",
);
const dir = mkdtempSync(join(tmpdir(), "awaaz-"));
try {
  const path = join(dir, "old.csv"),
    other = join(dir, "new.csv");
  writeFileSync(path, csv);
  for (const [v, status] of [
    ["A,A\nB,B", 0],
    ["A,hello\nB,B", 1],
    ["A,10\nB,B", 2],
    ["A,A", 3],
  ]) {
    writeFileSync(other, "script,transcript\n" + v);
    assert.equal(
      spawnSync(process.execPath, ["gate.mjs", path, other]).status,
      status,
    );
  }
} finally {
  rmSync(dir, { recursive: true });
}
const request = (action, body, key = "test") =>
  sources(
    new Request("https://lab.test/api/" + action, {
      method: "POST",
      headers: { "content-type": "application/json", "x-lab-key": key },
      body: JSON.stringify(body),
    }),
  );
const agent = {
    org: "org",
    workspace: "team",
    agent: "ivr",
    interaction: "20261007/id",
  },
  studio = { job: "dub_123", lang: "hi-IN" };
let calls = 0;
globalThis.fetch = async (url, options) => {
  calls++;
  if (
    url ===
    "https://apps.sarvam.ai/api/analytics/v1/org/team/ivr/transcripts/20261007%2Fid"
  ) {
    assert.equal(options.headers["X-API-Key"], "test");
    return Response.json({
      messages: [
        { role: "user", content: "private" },
        { role: "assistant", content: "Hello" },
      ],
    });
  }
  if (
    url === "https://api.sarvam.ai/dubbing/jobs/dub_123/export-status?limit=100"
  ) {
    assert.equal(options.headers["api-subscription-key"], "test");
    return Response.json({
      data: {
        exports: [
          {
            target_language: "hi-IN",
            export_type: "srt",
            is_stale: false,
            status: "completed",
            download_url:
              "https://api.sarvam.ai/dubbing/exports/dub_123/hi-IN/srt?sig=abc",
          },
        ],
      },
    });
  }
  assert.deepEqual(options.headers, {});
  return new Response("SRT");
};
assert.equal((await request("agent-turns", agent, "")).status, 401);
assert.equal(
  (await request("agent-turns", { ...agent, org: ".." })).status,
  400,
);
assert.equal(calls, 0);
assert.deepEqual(await (await request("agent-turns", agent)).json(), {
  turns: [{ label: "Assistant reply 1", text: "Hello" }],
});
assert.deepEqual(await (await request("studio-captions", studio)).json(), {
  srt: "SRT",
});
assert.equal(calls, 3);
globalThis.fetch = async () =>
  Response.json({
    data: {
      exports: [
        {
          target_language: "hi-IN",
          export_type: "srt",
          is_stale: false,
          status: "completed",
          download_url: "https://example.org/dubbing/exports/x",
        },
      ],
    },
  });
assert.equal((await request("studio-captions", studio)).status, 422);
console.log(
  "55 synthetic language checks, release transitions, CSV, CLI, subtitle and mocked source tests passed",
);
import { inspectText } from "./release.js";
for (const [reference, candidate, level] of [
  ["₹१,५००", "₹1500", 0],
  ["₹१,५००", "₹१५०००", 2],
  ["₹1,50,000", "₹150000", 0],
  ["₹15,00", "₹1500", 1],
  ["Code 004821", "Code 4821", 2],
  ["₹2.50", "₹2.05", 2],
  ["Pay ₹1,500", "Pay $1,500", 2],
  ["Pay 2 lakh", "Pay 2 crore", 2],
  ["₹100 credited", "₹100 debited", 2],
  ["आज जमा", "आज वजा", 2],
  ["Paid today", "Paid tomorrow", 2],
  ["आज", "उद्या", 2],
  ["8 AM", "8 PM", 2],
  ["I am fine", "I feel fine", 1],
  ["₹1500", "₹1500 tomorrow", 2],
  ["₹1500", "₹1500!", 1],
  ["₹१,५०० जमा झाले", "₹1500 जमा झाले", 0],
])
  assert.equal(inspectText(reference, candidate).level, level, candidate);
console.log("17 currency, direction, deadline and code checks passed");
