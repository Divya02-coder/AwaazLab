// Decode the browser's recording locally. Send only a mono 16 kHz PCM WAV.
export async function wav(blob, prepared) {
  const ctx = new AudioContext();
  try {
    const input = prepared
      ? ctx.createBuffer(1, prepared.samples.length, prepared.rate)
      : await ctx.decodeAudioData(await blob.arrayBuffer());
    if (prepared) input.copyToChannel(prepared.samples, 0);
    if (input.duration > 30 || input.duration < 0.25)
      throw Error("Use a clip between 0.25 and 30 seconds.");
    const offline = new OfflineAudioContext(
      1,
      Math.ceil(input.duration * 16000),
      16000,
    );
    const src = offline.createBufferSource();
    src.buffer = input;
    src.connect(offline.destination);
    src.start();
    const x = (await offline.startRendering()).getChannelData(0);
    const out = new DataView(new ArrayBuffer(44 + x.length * 2));
    function str(i, s) {
      [...s].forEach((c, j) => out.setUint8(i + j, c.charCodeAt(0)));
    }
    str(0, "RIFF");
    str(8, "WAVEfmt ");
    str(36, "data");
    for (const [i, v] of [
      [4, 36 + x.length * 2],
      [16, 16],
      [24, 16000],
      [28, 32000],
      [40, x.length * 2],
    ])
      out.setUint32(i, v, true);
    for (const [i, v] of [
      [20, 1],
      [22, 1],
      [32, 2],
      [34, 16],
    ])
      out.setUint16(i, v, true);
    x.forEach((v, i) =>
      out.setInt16(
        44 + 2 * i,
        Math.max(-32768, Math.min(32767, v * 32767)),
        true,
      ),
    );
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(new Blob([out]));
    });
  } finally {
    await ctx.close();
  }
}
