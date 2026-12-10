/** Body-scan step of the wind-down: what to say, and when to move on. */

/** Head to toe. The order matches the `region` prop of the BodyScan animation. */
export const BODY_REGIONS = [
  {
    en: "Head",
    bn: "মাথা",
    cueEn: "Let your forehead smooth out. Unclench your jaw and let your eyes rest.",
    cueBn: "কপালটা ঢিলে হতে দিন। চোয়াল আলগা করুন, চোখকে বিশ্রাম দিন।",
  },
  {
    en: "Neck and shoulders",
    bn: "ঘাড় ও কাঁধ",
    cueEn: "Let your shoulders drop away from your ears. Your neck can be soft.",
    cueBn: "কাঁধ দুটো কান থেকে নিচে নামতে দিন। ঘাড় নরম থাকুক।",
  },
  {
    en: "Arms and hands",
    bn: "বাহু ও হাত",
    cueEn: "Let your arms grow heavy. Open your hands and let your fingers rest.",
    cueBn: "বাহু দুটো ভারী হতে দিন। হাতের মুঠো খুলে আঙুলগুলো ছেড়ে দিন।",
  },
  {
    en: "Chest and belly",
    bn: "বুক ও পেট",
    cueEn: "Notice your breath moving here. There is no need to change it.",
    cueBn: "শ্বাসের ওঠানামা খেয়াল করুন। বদলানোর দরকার নেই।",
  },
  {
    en: "Hips and legs",
    bn: "কোমর ও পা",
    cueEn: "Let the bed or chair take your weight. Your legs have nothing to do now.",
    cueBn: "শরীরের ভার বিছানা বা চেয়ারের ওপর ছেড়ে দিন। পা দুটোর এখন আর কোনো কাজ নেই।",
  },
  {
    en: "Feet",
    bn: "পায়ের পাতা",
    cueEn: "Let your feet and toes loosen. Your whole body can rest.",
    cueBn: "পায়ের পাতা আর আঙুল ঢিলে করে দিন। পুরো শরীর বিশ্রাম নিক।",
  },
] as const;

/** Length of the whole scan for the 5 and 10 minute routines. */
export const BODY_SCAN_SECONDS = { 5: 90, 10: 180 } as const;

export type RoutineMinutes = keyof typeof BODY_SCAN_SECONDS;

export function secondsPerRegion(routine: RoutineMinutes): number {
  return BODY_SCAN_SECONDS[routine] / BODY_REGIONS.length;
}

/** Where the scan is after `elapsedMs`. `done` once the last region has had its full turn. */
export function scanPosition(elapsedMs: number, routine: RoutineMinutes): { region: number; done: boolean } {
  const index = Math.floor(Math.max(0, elapsedMs) / (secondsPerRegion(routine) * 1000));
  return { region: Math.min(index, BODY_REGIONS.length - 1), done: index >= BODY_REGIONS.length };
}
