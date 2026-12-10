export const CYCLE_MINUTES = 90;
export const FALL_ASLEEP_MINUTES = 15;
export const CAFFEINE_CUTOFF_HOURS = 8;
const DAY = 24 * 60;

export type Bedtime = {
  time: string; // "HH:MM", 24-hour
  cycles: number;
  sleepHours: number;
};

/** Minutes after midnight for "HH:MM", or null if it is not a valid time. */
export function parseTime(value: string): number | null {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

/** Wraps around midnight in both directions. */
export function formatMinutes(minutes: number): string {
  const m = ((minutes % DAY) + DAY) % DAY;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** Times to be in bed so you wake at the end of a 90-minute cycle. Longest sleep first. */
export function bedtimesFor(wakeTime: string, cycles: number[] = [6, 5, 4, 3]): Bedtime[] {
  const wake = parseTime(wakeTime);
  if (wake === null) return [];
  return cycles.map((n) => ({
    time: formatMinutes(wake - n * CYCLE_MINUTES - FALL_ASLEEP_MINUTES),
    cycles: n,
    sleepHours: (n * CYCLE_MINUTES) / 60,
  }));
}

export function closestToGoal(options: Bedtime[], goalHours: number): Bedtime | undefined {
  return [...options].sort(
    (a, b) => Math.abs(a.sleepHours - goalHours) - Math.abs(b.sleepHours - goalHours),
  )[0];
}

/** Latest time for tea or coffee: about 8 hours before bed. Null for an invalid bedtime. */
export function caffeineCutoff(bedtime: string): string | null {
  const bed = parseTime(bedtime);
  return bed === null ? null : formatMinutes(bed - CAFFEINE_CUTOFF_HOURS * 60);
}

/** "23:05" -> "11:05 PM" (or the Bangla equivalent). */
export function displayTime(value: string, language: "en" | "bn"): string {
  const minutes = parseTime(value);
  if (minutes === null) return value;
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60));
}
