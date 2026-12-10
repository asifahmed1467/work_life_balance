/** Night runs from 18:00 to 06:00 local time. */
export const NIGHT_START = 18;
export const NIGHT_END = 6;

export type ThemeChoice = "auto" | "day" | "night";
export const THEME_KEY = "unwind-theme";

export function isNight(choice: ThemeChoice, date = new Date()): boolean {
  if (choice !== "auto") return choice === "night";
  const hour = date.getHours();
  return hour >= NIGHT_START || hour < NIGHT_END;
}

/** Runs in <head> before first paint so there is no flash of the wrong theme. */
export const themeInitScript = `(function(){try{var c=localStorage.getItem("${THEME_KEY}")||"auto";var h=new Date().getHours();var n=c==="night"||(c!=="day"&&(h>=${NIGHT_START}||h<${NIGHT_END}));document.documentElement.classList.toggle("dark",n)}catch(e){}})()`;
