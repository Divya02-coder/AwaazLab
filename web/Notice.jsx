import React, { useState } from "react";
export function Notice({ api, lang, request, apply }) {
  const [file, setFile] = useState(null),
    [job, setJob] = useState(""),
    [draft, edit] = useState(null);
  function run() {
    request("Reading notice", async () => {
      let id = job;
      if (!id) {
        const image = await new Promise((resolve, reject) => {
          let reader = new FileReader();
          reader.onerror = () => reject(Error("Cannot read image."));
          reader.onload = () => resolve(reader.result.split(",")[1]);
          reader.readAsDataURL(file);
        });
        const result = await api("notice", { lang, image });
        id = result.job;
        setJob(id);
      }
      for (let i = 0; i < 6; i++) {
        await new Promise((r) => setTimeout(r, 1800));
        const result = await api("notice", { lang, job: id });
        if (result.failed) {
          setJob("");
          throw Error("Parsing failed. Check the notice before trying again.");
        }
        if (result.pending) continue;
        setJob("");
        edit(result.text);
        return;
      }
    });
  }
  return (
    <details className="tools">
      <summary>Import a notice · Document AI</summary>
      <p>
        Test how a written payment notice sounds. Select a cropped, synthetic or
        redacted PNG or JPEG up to 2 MB. Never send account data or real codes.
        Uses the selected language.
      </p>
      <input
        aria-label="Notice image"
        type="file"
        accept="image/png,image/jpeg"
        onChange={(e) => {
          setFile(e.target.files[0]);
          setJob("");
          edit(null);
        }}
      />
      {file?.size > 2000000 ? (
        <p className="warn">Choose a smaller image.</p>
      ) : (
        file && (
          <button onClick={run}>
            {job ? "Check existing job" : "Send to Sarvam · 1 parse job"}
          </button>
        )
      )}
      {job && (
        <p role="status">
          Keep this tab open. Check again if parsing takes longer.
        </p>
      )}
      {draft !== null && (
        <>
          <label>
            Verify the extracted amount and wording
            <textarea value={draft} onChange={(e) => edit(e.target.value)} />
          </label>
          <p>
            {Array.from(draft).length} / 500 characters. Remove any markup.
            Applying replaces the script and clears the current take.
          </p>
          <button
            disabled={!draft.trim() || Array.from(draft).length > 500}
            onClick={() => {
              apply(draft.trim());
              edit(null);
            }}
          >
            Use verified script
          </button>
        </>
      )}
    </details>
  );
}
