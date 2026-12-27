import { languages } from "./data.js";
// Each pair varies a single comma. Do not change published inputs in place.
export const demos = languages
  .slice(0, 3)
  .flatMap(([name, lang, speaker, payment], i) =>
    [0, 1].map((variant) => ({
      code: lang + "-" + variant,
      name,
      lang,
      speaker,
      i,
      variant,
      script: variant ? payment.replace(",", "") : payment,
    })),
  );
