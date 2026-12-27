import { compare } from "./data.js";
export function batch(text) {
  if (text.length > 250000) throw Error("Use a CSV under 250 KB.");
  const rows = [];
  let row = [],
    value = "",
    quoted = false,
    closed = false;
  const fail = () => {
    throw Error(
      "Check CSV quotes and commas near row " + (rows.length + 1) + ".",
    );
  };
  text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n") + "\n";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          value += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else value += c;
    } else if (c === "," || c === "\n") {
      row.push(value.trim());
      value = "";
      closed = false;
      if (c === "\n") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else if (c === '"' && !value && !closed) quoted = true;
    else if (closed || c === '"') fail();
    else value += c;
  }
  if (quoted) fail();
  const header = rows.shift();
  if (
    header?.length !== 2 ||
    header[0].toLowerCase() !== "script" ||
    header[1].toLowerCase() !== "transcript"
  )
    throw Error("Use script,transcript as your two column headers.");
  if (!rows.length || rows.length > 100) throw Error("Include 1 to 100 rows.");
  return rows.map((r, i) => {
    if (r.length !== 2 || r.some((x) => !x || x.length > 500))
      throw Error(
        "Row " +
          (i + 2) +
          " needs two fields of 1–500 characters. Quote fields containing commas.",
      );
    const [script, transcript] = r;
    return {
      row: i + 2,
      script,
      transcript,
      result: compare(script, transcript),
    };
  });
}
