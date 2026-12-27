import { languages } from "./data.js";
export const voices = [...new Set(languages.map((x) => x[2]))];
export const validVoice = (s) =>
  typeof s === "string" && /^[a-z0-9_]{1,80}$/.test(s);
export function readVoice() {
  try {
    const s = localStorage.getItem("awaaz.speaker");
    return validVoice(s) ? s : null;
  } catch {
    return null;
  }
}
export function rememberVoice(s) {
  try {
    if (s === null) localStorage.removeItem("awaaz.speaker");
    else if (validVoice(s)) localStorage.setItem("awaaz.speaker", s);
    return true;
  } catch {
    return false;
  }
}
export function speakerFor(i, s) {
  return s === null ? languages[i][2] : s;
}
export const stress = [
  [
    "Large payment",
    "Your payment of ₹1,50,000 was received.",
    "आपका ₹1,50,000 का payment सफल हो गया है।",
    "तुमच्या खात्यात ₹१,५०,००० जमा झाले आहेत.",
  ],
  [
    "Mixed-language refund",
    "Your ₹1,500 refund is still pending.",
    "आपका ₹1,500 का refund अभी pending है।",
    "तुमचा ₹१,५०० चा refund अजून pending आहे.",
  ],
  [
    "Negation",
    "Your ₹1,500 payment was not successful.",
    "आपका ₹1,500 का payment सफल नहीं हुआ।",
    "तुमचे ₹१,५०० चे पेमेंट यशस्वी झाले नाही.",
  ],
];
