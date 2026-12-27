import { equivalent } from "./amounts.js";
export const languages = [
  [
    "English",
    "en-IN",
    "aparna_en_companion",
    "Your payment of ₹1,500 was received.",
    "Your test code is 004821.",
    "Your train leaves at 8 AM.",
  ],
  [
    "Hindi",
    "hi-IN",
    "ishita_hi_banking",
    "आपका ₹1,500 का payment सफल हो गया है।",
    "आपका कोड 004821 है।",
    "आपकी ट्रेन सुबह 8 बजे निकलेगी।",
  ],
  [
    "Marathi",
    "mr-IN",
    "mrunal_mr_narration",
    "तुमच्या खात्यात ₹१,५०० जमा झाले आहेत.",
    "तुमचा कोड 004821 आहे.",
    "तुमची गाडी सकाळी ८ वाजता सुटेल.",
  ],
  [
    "Tamil",
    "ta-IN",
    "gokul_ta_narration",
    "₹1,500 பெறப்பட்டது.",
    "உங்கள் குறியீடு 004821.",
    "உங்கள் ரயில் காலை 8 மணிக்குப் புறப்படும்.",
  ],
  [
    "Telugu",
    "te-IN",
    "kavitha_te_narration",
    "మీ చెల్లింపు ₹1,500 అందింది.",
    "మీ కోడ్ 004821.",
    "మీ రైలు ఉదయం 8 గంటలకు బయలుదేరుతుంది.",
  ],
  [
    "Kannada",
    "kn-IN",
    "suchitra_kn_narration",
    "₹1,500 ಪಾವತಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ.",
    "ನಿಮ್ಮ ಕೋಡ್ 004821.",
    "ನಿಮ್ಮ ರೈಲು ಬೆಳಿಗ್ಗೆ 8 ಗಂಟೆಗೆ ಹೊರಡುತ್ತದೆ.",
  ],
  [
    "Gujarati",
    "gu-IN",
    "aparna_en_companion",
    "તમારી ₹1,500 ની ચુકવણી મળી છે.",
    "તમારો કોડ 004821 છે.",
    "તમારી ટ્રેન સવારે 8 વાગ્યે ઉપડશે.",
  ],
  [
    "Bengali",
    "bn-IN",
    "bimal_bn_suspense",
    "আপনার ₹১,৫০০ পেমেন্ট পাওয়া গেছে।",
    "আপনার কোড 004821।",
    "আপনার ট্রেন সকাল ৮টায় ছাড়বে।",
  ],
  [
    "Punjabi",
    "pa-IN",
    "harpreet_pa_narration",
    "ਤੁਹਾਡਾ ₹1,500 ਦਾ ਭੁਗਤਾਨ ਮਿਲ ਗਿਆ ਹੈ।",
    "ਤੁਹਾਡਾ ਕੋਡ 004821 ਹੈ।",
    "ਤੁਹਾਡੀ ਰੇਲ ਸਵੇਰੇ 8 ਵਜੇ ਚੱਲੇਗੀ।",
  ],
  [
    "Malayalam",
    "ml-IN",
    "aparna_en_companion",
    "₹1,500 ലഭിച്ചു.",
    "നിങ്ങളുടെ കോഡ് 004821 ആണ്.",
    "നിങ്ങളുടെ ട്രെയിൻ രാവിലെ 8 മണിക്ക് പുറപ്പെടും.",
  ],
  [
    "Odia",
    "od-IN",
    "aparna_en_companion",
    "ଆପଣଙ୍କ ₹1,500 ଦେୟ ମିଳିଛି।",
    "ଆପଣଙ୍କ କୋଡ୍ 004821।",
    "ଆପଣଙ୍କ ଟ୍ରେନ୍ ସକାଳ 8ଟାରେ ଛାଡ଼ିବ।",
  ],
];
// Pairs use the same amount so reviewers can isolate status changes.
const statusPairs = [
  ["Your ₹1,500 payment was successful.", "successful", "failed"],
  ["आपका ₹1,500 का भुगतान सफल हुआ।", "सफल", "असफल"],
  ["तुमचे ₹१,५०० चे पेमेंट यशस्वी झाले.", "यशस्वी", "अयशस्वी"],
  ["₹1,500 பரிவர்த்தனை வெற்றி பெற்றது.", "வெற்றி", "தோல்வி"],
  ["₹1,500 చెల్లింపు విజయవంతమైంది.", "విజయవంతమైంది", "విఫలమైంది"],
  ["₹1,500 ಪಾವತಿ ಯಶಸ್ವಿಯಾಗಿದೆ.", "ಯಶಸ್ವಿಯಾಗಿದೆ", "ವಿಫಲವಾಗಿದೆ"],
  ["તમારી ₹1,500 ની ચુકવણી સફળ થઈ.", "સફળ", "નિષ્ફળ"],
  ["আপনার ₹১,৫০০ পেমেন্ট সফল হয়েছে।", "সফল", "ব্যর্থ"],
  ["ਤੁਹਾਡਾ ₹1,500 ਦਾ ਭੁਗਤਾਨ ਸਫਲ ਹੋਇਆ।", "ਸਫਲ", "ਅਸਫਲ"],
  ["₹1,500 പേയ്‌മെന്റ് വിജയിച്ചു.", "വിജയിച്ചു", "പരാജയപ്പെട്ടു"],
  ["ଆପଣଙ୍କ ₹1,500 ଦେୟ ସଫଳ ହେଲା।", "ସଫଳ", "ବିଫଳ"],
];
languages.forEach((row, i) => row.push(statusPairs[i][0]));
export function statusSample(i) {
  const [script, yes, no] = statusPairs[i];
  return script.replace(yes, no);
}
const statusWords = new Set(
  [
    ...statusPairs.flatMap((row) => row.slice(1)),
    "succeeded",
    "unsuccessful",
    "pending",
    "declined",
    "approved",
    "rejected",
    "not",
    "never",
    "no",
    "नहीं",
    "नही",
    "नाही",
    "नाहीत",
    "विफल",
    "नाकारले",
    "असफल",
    "இல்லை",
    "లేదు",
    "ಇಲ್ಲ",
    "નથી",
    "না",
    "ਨਹੀਂ",
    "ഇല്ല",
    "ନାହିଁ",
  ].map((w) => w.normalize("NFC")),
);
export const categories = ["Payment", "Test code", "Travel", "Payment status"];
export const tones = [
  "Plain",
  "happy",
  "sad",
  "confused",
  "angry",
  "fear",
  "whisper",
  "shout",
];
export function strip(s) {
  return s
    .replace(
      /<\/?(?:happy|angry|sad|fear|confused|whisper|shout|lust)>|\[(?:LAUGH|SIGH|COUGH|CRY)\]/g,
      " ",
    )
    .trim();
}
function normalize(s) {
  return s
    .normalize("NFC")
    .replace(
      /[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯]/g,
      (c) => (c.charCodeAt(0) % 16) - 6,
    );
}
const nums = (s) =>
  [...normalize(s).matchAll(/\d+(?:,\d{2,3})*(?:\.\d+)?/g)].map((m) =>
    m[0].replaceAll(",", ""),
  );
const words = (s) =>
  normalize(s)
    .toLowerCase()
    .replace(/(\d),(?=\d{2,3}(?:,|\D|$))/g, "$1")
    .match(/\d+(?:\.\d+)?|[\p{L}\p{M}]+/gu) || [];
export function compare(a, b) {
  a = strip(a);
  let x = words(a),
    y = words(b),
    p = y.map((_, i) => i + 1);
  p.unshift(0);
  for (let i = 0; i < x.length; i++) {
    let r = [i + 1];
    for (let j = 0; j < y.length; j++)
      r.push(Math.min(r[j] + 1, p[j + 1] + 1, p[j] + (x[i] !== y[j])));
    p = r;
  }
  let expected = nums(a),
    heard = nums(b);
  const before = x.filter((w) => statusWords.has(w)),
    after = y.filter((w) => statusWords.has(w));
  const wording =
    JSON.stringify(before) !== JSON.stringify(after) ? { before, after } : null;
  const digitFlag = JSON.stringify(expected) !== JSON.stringify(heard);
  const amountAlias = digitFlag ? equivalent(a, b) : null;
  return {
    digitFlag,
    amountAlias,
    wording,
    wer: x.length ? +((100 * p.at(-1)) / x.length).toFixed(1) : null,
    edits: p.at(-1),
    expected,
    heard,
    flag: digitFlag && !amountAlias,
  };
}
export async function measure(encoded) {
  const ctx = new AudioContext();
  try {
    const clip = await ctx.decodeAudioData(
      Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)).buffer,
    );
    if (clip.duration > 90) throw Error("Please choose a shorter clip.");
    const x = clip.getChannelData(0),
      w = Math.ceil(x.length / 128),
      peaks = [],
      energy = [],
      pitch = [];
    let sum = 0;
    for (let i = 0; i < x.length; i += w) {
      let peak = 0;
      for (let j = i; j < i + w && j < x.length; j++) {
        peak = Math.max(peak, Math.abs(x[j]));
        sum += x[j] * x[j];
      }
      peaks.push(peak);
    }
    const max = Math.max(...peaks, 0.001);
    const step = Math.ceil(clip.sampleRate / 8000),
      sr = clip.sampleRate / step;
    const n = Math.round(0.04 * sr),
      v = new Float32Array(n);
    for (let i = 0; i + n * step < x.length; i += step * n) {
      let e = 0;
      for (let k = 0; k < n; k++) {
        v[k] = x[i + k * step];
        e += v[k] ** 2;
      }
      energy.push(Math.sqrt(e / n));
      if (e / n < 0.0001) continue;
      let best = 0.42,
        f = 0;
      for (let lag = Math.ceil(sr / 400); lag <= sr / 75; lag++) {
        let c = 0;
        for (let k = lag; k < n; k++) c += v[k] * v[k - lag];
        if (c / e > best) {
          best = c / e;
          f = sr / lag;
        }
      }
      if (f) pitch.push(f);
    }
    pitch.sort((a, b) => a - b);
    return {
      duration: +clip.duration.toFixed(2),
      pitch: pitch.length > 4 ? Math.round(pitch[pitch.length >> 1]) : null,
      rms: +(10 * Math.log10(Math.max(1e-12, sum / x.length))).toFixed(1),
      quiet: Math.round(
        (100 * energy.filter((e) => e < Math.max(0.003, max * 0.04)).length) /
          energy.length,
      ),
      peaks: peaks.map((v) => v / max),
    };
  } finally {
    await ctx.close();
  }
}
