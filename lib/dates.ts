/** Local-time date helpers. Never use toISOString() for day keys: it is UTC. */

const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DD" in the device's time zone. */
export function localDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** The last `count` day keys, oldest first, ending with `today`. */
export function lastDayKeys(count: number, today: Date = new Date()): string[] {
  return Array.from({ length: count }, (_, i) => localDateKey(addDays(today, i - count + 1)));
}

/**
 * Sleep is filed under the morning you wake up. A wind-down at 11 PM belongs to
 * tomorrow; one at 1 AM belongs to today.
 */
export function wakeDateKey(now: Date = new Date()): string {
  return localDateKey(now.getHours() >= 12 ? addDays(now, 1) : now);
}

/** An evening check-in done just after midnight still belongs to the day before. */
export function eveningDateKey(now: Date = new Date()): string {
  return localDateKey(now.getHours() < 4 ? addDays(now, -1) : now);
}
