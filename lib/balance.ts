/** Pure helpers for the balance tools and the nutrition page. */
import { banglaDigits, formatMinutes, parseTime } from "./sleep-math";

export const AREAS = [
  { id: "work", en: "Work or study", bn: "কাজ বা পড়া" },
  { id: "rest", en: "Rest and sleep", bn: "বিশ্রাম ও ঘুম" },
  { id: "family", en: "Family and friends", bn: "পরিবার ও বন্ধু" },
  { id: "self", en: "Time for me", bn: "নিজের জন্য" },
  { id: "screen", en: "Leisure screen", bn: "বিনোদনের স্ক্রিন" },
] as const;

export type AreaId = (typeof AREAS)[number]["id"];
export type Hours = Record<AreaId, number>;

export const NO_HOURS: Hours = { work: 0, rest: 0, family: 0, self: 0, screen: 0 };

export const totalHours = (hours: Hours) => AREAS.reduce((sum, a) => sum + hours[a.id], 0);

/** Adds `delta` hours to one area, keeping it at least 0 and the day at most 24. */
export function adjustHours(hours: Hours, area: AreaId, delta: number): Hours {
  const room = 24 - totalHours(hours);
  const next = Math.max(0, hours[area] + Math.min(delta, room));
  return { ...hours, [area]: next };
}

/** "24:59" style countdown, never negative; Bangla digits for "bn". */
export function countdown(ms: number, language: "en" | "bn" = "en"): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return language === "bn" ? banglaDigits(clock) : clock;
}

/** Suggested meal times from waking and bedtime. Null if either time is invalid. */
export function mealTimes(wakeTime: string, bedtime: string) {
  const wake = parseTime(wakeTime);
  const bed = parseTime(bedtime);
  if (wake === null || bed === null) return null;
  return {
    breakfast: formatMinutes(wake + 60),
    lunch: formatMinutes(wake + 6 * 60),
    dinnerFrom: formatMinutes(bed - 3 * 60),
    dinnerBy: formatMinutes(bed - 2 * 60),
  };
}
