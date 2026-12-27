import fs from "node:fs";
import { align, evaluate } from "./release.js";
try {
  const files = process.argv.slice(2);
  if (files.length !== 2 || files.some((f) => fs.statSync(f).size > 250000))
    throw Error("Provide baseline and candidate CSVs up to 250 KB each.");
  const report = evaluate(
    align(...files.map((f) => fs.readFileSync(f, "utf8"))),
  );
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.critical ? 2 : report.review ? 1 : 0;
} catch (e) {
  console.error(e.code ? "Could not open CSV." : e.message);
  process.exitCode = 3;
}
