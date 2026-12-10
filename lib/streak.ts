/** Gentle sleep streak (plan.md 5.3): consecutive nights with a wind-down. */
import { addDays, localDateKey, wakeDateKey } from "./dates";
import type { SleepLog } from "./db";

/**
 * Nights are keyed by the local date of the morning you wake up (see dates.ts).
 * Tonight not being done yet does not end the streak: it is then counted up to
 * the night before.
 */
export function windDownStreak(
  logs: Pick<SleepLog, "date" | "windDownUsed">[],
  now: Date = new Date(),
): number {
  const used = new Set(logs.filter((log) => log.windDownUsed).map((log) => log.date));
  const [year, month, date] = wakeDateKey(now).split("-").map(Number);
  let day = new Date(year, month - 1, date, 12); // noon: safe across clock changes
  if (!used.has(localDateKey(day))) day = addDays(day, -1);

  let nights = 0;
  while (used.has(localDateKey(day))) {
    nights += 1;
    day = addDays(day, -1);
  }
  return nights;
}
