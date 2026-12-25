export const cases = [
  [
    "Payment amount",
    "en-IN",
    "aparna_en_companion",
    "Your payment of ₹1,500 was received.",
  ],
  [
    "Hindi + English",
    "hi-IN",
    "ishita_hi_banking",
    "आपका ₹1,250 का payment सफल हो गया है।",
  ],
  [
    "Marathi payment",
    "mr-IN",
    "mrunal_mr_narration",
    "तुमच्या खात्यात ₹१,५०० जमा झाले आहेत.",
  ],
  [
    "Leading zeros",
    "en-IN",
    "aparna_en_companion",
    "Your test code is 004821.",
  ],
  [
    "Marathi + English",
    "mr-IN",
    "mrunal_mr_narration",
    "तुमची appointment उद्या सकाळी ८ वाजता आहे.",
  ],
  [
    "Place & date",
    "en-IN",
    "aparna_en_companion",
    "Great news! Your ticket to पुणे is confirmed for 3 November.",
  ],
  [
    "Hindi warning",
    "hi-IN",
    "ishita_hi_banking",
    "सावधान! अपना OTP किसी को न बताएं।",
  ],
  [
    "Quiet delivery",
    "en-IN",
    "aparna_en_companion",
    "<whisper>Keep this a secret.",
  ],
];
export function suggest(text) {
  if (/<[^>]+>/.test(text)) return "";
  if (/great news|congratulations|अभिनंदन|बधाई|खुशखबरी/i.test(text))
    return "happy";
  if (/sadly|दुखद|दुःख/i.test(text)) return "sad";
  if (/keep this a secret|फुसफुसा/i.test(text)) return "whisper";
  return "";
}
