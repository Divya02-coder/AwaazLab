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
