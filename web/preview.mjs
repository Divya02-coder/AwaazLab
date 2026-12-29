// Local, static preview of the offline checks. Never serve the project root.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/app.js", ["app.js", "text/javascript"]],
  ["/style.css", ["style.css", "text/css"]],
]);
const assets = new Map(
  [...files].map(([path, [file, mime]]) => [
    path,
    [readFileSync(new URL("./dist/" + file, import.meta.url)), mime],
  ]),
);
createServer((req, res) => {
  const asset = assets.get(req.url);
  if (!asset) {
    res.writeHead(404, { "Content-Type": "application/json" });
    return res.end(
      JSON.stringify({
        error: "Use the hosted site for audio and live requests.",
      }),
    );
  }
  res.writeHead(200, { "Content-Type": asset[1] + "; charset=utf-8" });
  res.end(asset[0]);
}).listen(8080, "127.0.0.1", () =>
  console.log("Open http://127.0.0.1:8080/#releases"),
);
