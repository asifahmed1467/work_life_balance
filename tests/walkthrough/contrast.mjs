// Contrast of the theme token pairs in app/globals.css. No browser.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8").replace(/\r/g, "");

function tokens(selector) {
  const body = css.slice(css.indexOf(`\n${selector} {`) + 1).split("}")[0];
  return Object.fromEntries([...body.matchAll(/--([a-z-]+): *(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
}

const luminance = (hex) =>
  [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);

const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((hi + 0.05) / (lo + 0.05)).toFixed(2);
};

const text = [
  "foreground/background", "muted-foreground/background", "muted-foreground/card", "muted-foreground/muted",
  "card-foreground/card", "primary-foreground/primary", "secondary-foreground/secondary",
  "accent-foreground/accent", "foreground/muted", "destructive/background", "destructive/card",
];
const ui = [
  "input/background", "input/card", "ring/background", "ring/card",
  "primary/background", "primary/card", "border/background", "border/card",
];

for (const [name, selector] of [["day", ":root"], ["night", ".dark"]]) {
  const t = tokens(selector);
  for (const [pairs, min] of [[text, 4.5], [ui, 3]]) {
    for (const pair of pairs) {
      const [fg, bg] = pair.split("/");
      const r = ratio(t[fg], t[bg]);
      console.log(`${name} ${pair} ${r}${r < min ? `  BELOW ${min}` : ""}`);
    }
  }
}

// Text drawn straight on the sunset gradient of DayNightBackground (night tokens).
const night = tokens(".dark");
for (const stop of ["#1e2a5a", "#51376b", "#8a4a60"]) {
  console.log(`sunset ${stop}: foreground ${ratio(night.foreground, stop)}, muted-foreground ${ratio(night["muted-foreground"], stop)}`);
}
