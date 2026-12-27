export const config = { path: ["/api/agent-turns", "/api/studio-captions"] };
const reply = (x, status = 200) =>
  Response.json(x, { status, headers: { "cache-control": "no-store" } });
const fail = (error, status = 400) => reply({ error }, status);
const id = (x) => typeof x === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(x);
async function get(url, headers) {
  const res = await fetch(url, {
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw Error();
  return res;
}
export default async function sources(req) {
  if (
    req.method !== "POST" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return fail("Use JSON POST.");
  const key = req.headers.get("x-lab-key");
  if (!key || key.length > 512) return fail("Connect a key first.", 401);
  if (Number(req.headers.get("content-length")) > 4096)
    return fail("Request too long.", 413);
  try {
    const path = new URL(req.url).pathname;
    const { org, workspace, agent, interaction, job, lang } = await req.json();
    if (path === "/api/agent-turns") {
      const parts =
        typeof interaction === "string" ? interaction.split("/") : [];
      if (parts.length !== 2 || ![org, workspace, agent, ...parts].every(id))
        return fail("Use valid IDs and an interaction in date/id format.");
      const url =
        "https://apps.sarvam.ai/api/analytics/v1/" +
        [
          org,
          workspace,
          agent,
          "transcripts",
          encodeURIComponent(interaction),
        ].join("/");
      const data = await (await get(url, { "X-API-Key": key })).json();
      const turns = data.messages
        .filter(
          (m) =>
            m.role === "assistant" &&
            typeof m.content === "string" &&
            m.content.trim(),
        )
        .map((m, i) => ({
          label: "Assistant reply " + (i + 1),
          text: m.content,
        }));
      if (
        !turns.length ||
        turns.length > 500 ||
        JSON.stringify(turns).length > 250000
      )
        return fail("No usable replies or transcript too large.", 422);
      return reply({ turns });
    }
    if (path !== "/api/studio-captions" || !id(job) || !id(lang))
      return fail("Check job ID and language.");
    const data = await (
      await get(
        "https://api.sarvam.ai/dubbing/jobs/" +
          job +
          "/export-status?limit=100",
        { "api-subscription-key": key },
      )
    ).json();
    const item = data.data.exports.find(
      (x) =>
        x.target_language === lang &&
        x.export_type === "srt" &&
        x.status === "completed" &&
        x.is_stale === false,
    );
    if (!item?.download_url)
      return fail(
        "No current SRT for that language. Export subtitles first.",
        422,
      );
    const u = new URL(item.download_url);
    if (
      u.origin !== "https://api.sarvam.ai" ||
      !u.pathname.startsWith("/dubbing/exports/") ||
      u.username ||
      u.password
    )
      return fail("Use the local SRT importer for this download host.", 422);
    const res = await get(u.href, {});
    const srt = await res.text();
    if (srt.length > 250000) return fail("Use a shorter SRT.", 413);
    return reply({ srt });
  } catch {
    return fail(
      "Could not read this source. Check access, IDs and export availability.",
      502,
    );
  }
}
