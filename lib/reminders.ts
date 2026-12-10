/** Pure logic for the bedtime reminder: when it is due, and the calendar (.ics) version. */
import { localDateKey } from "./dates";
import { parseTime } from "./sleep-math";

export const REMINDER_KEY = "unwind-reminder"; // JSON { since: epoch ms }, present only while on
export const REMINDER_LAST_KEY = "unwind-reminder-last"; // the occurrence already shown
/** A reminder this late (sleeping laptop, throttled tab) is still worth showing; later is not. */
export const GRACE_MINUTES = 15;

/** When the reminder was switched on, or null if it is off. */
export function reminderSince(raw: string | null): number | null {
  if (!raw) return null;
  try {
    const since = (JSON.parse(raw) as { since?: unknown } | null)?.since;
    return typeof since === "number" ? since : null;
  } catch {
    return null;
  }
}

/** The bedtime on the local calendar day `offset` days from `now`. */
function occurrence(minutes: number, now: Date, offset: number): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, Math.floor(minutes / 60), minutes % 60);
}

/** The next time the clock reads `bedtime`, strictly after `now`. Null for an invalid time. */
export function nextReminder(bedtime: string, now: Date = new Date()): Date | null {
  const minutes = parseTime(bedtime);
  if (minutes === null) return null;
  const today = occurrence(minutes, now, 0);
  return today > now ? today : occurrence(minutes, now, 1);
}

/**
 * The key of the occurrence that should be shown now, or null. `since` is when the
 * reminder was switched on or the bedtime last saved: earlier times never fire.
 */
export function dueReminder(
  bedtime: string,
  now: Date,
  { since, last }: { since: number; last: string | null },
): string | null {
  const minutes = parseTime(bedtime);
  if (minutes === null) return null;
  for (const offset of [0, -1]) { // yesterday: 23:55 checked just after midnight
    const at = occurrence(minutes, now, offset);
    const late = now.getTime() - at.getTime();
    if (late < 0 || late > GRACE_MINUTES * 60_000 || at.getTime() < since) continue;
    const key = `${localDateKey(at)} ${bedtime}`;
    return key === last ? null : key;
  }
  return null;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Floating local time: no zone, so it stays at the same clock time wherever the phone is. */
function floating(date: Date): string {
  return `${localDateKey(date).replaceAll("-", "")}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

/** Escapes a TEXT value (RFC 5545 3.3.11). */
export function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r\n|\r|\n/g, "\\n");
}

/** Lines are limited to 75 bytes; longer ones continue after CRLF and a space. */
export function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  let folded = "";
  let bytes = 0;
  for (const char of line) { // whole code points, so Bangla and emoji stay intact
    const size = encoder.encode(char).length;
    if (bytes + size > 75) {
      folded += "\r\n ";
      bytes = 1;
    }
    folded += char;
    bytes += size;
  }
  return folded;
}

/** A daily repeating calendar reminder at `bedtime`, with an alarm. Null for an invalid time. */
export function reminderIcs({
  bedtime,
  title,
  description,
  now = new Date(),
}: {
  bedtime: string;
  title: string;
  description: string;
  now?: Date;
}): string | null {
  const start = nextReminder(bedtime, now);
  if (!start) return null;
  const stamp = `${now.toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Unwind//Bedtime reminder//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:bedtime-reminder@unwind",
    `DTSTAMP:${stamp}`,
    `DTSTART:${floating(start)}`,
    "DURATION:PT15M",
    "RRULE:FREQ=DAILY",
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(title)}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}
