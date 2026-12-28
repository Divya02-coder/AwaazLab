import { build } from "esbuild";
import fs from "node:fs";
const app = await build({
  entryPoints: ["app.jsx"],
  bundle: true,
  write: false,
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
const page =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AwaazLab · Voice testing studio</title><link rel="stylesheet" href="/style.css"><div id="root"></div><script src="/app.js" defer></script></html>';
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/index.html", page);
fs.writeFileSync("dist/app.js", app.outputFiles[0].text);
fs.writeFileSync(
  "dist/style.css",
  fs.readFileSync("style.css", "utf8") +
    "\n" +
    fs.readFileSync("segments.css", "utf8"),
);
