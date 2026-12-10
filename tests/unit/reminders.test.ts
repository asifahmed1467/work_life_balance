import { describe, expect, it } from "vitest";
import {
  dueReminder,
  escapeIcs,
  foldIcsLine,
  GRACE_MINUTES,
  nextReminder,
  reminderIcs,
  reminderSince,
} from "@/lib/reminders";

const at = (day: number, hour: number, minute = 0, second = 0) => new Date(2026, 11, day, hour, minute, second);
const bytes = (s: string) => new TextEncoder().encode(s).length;

describe("reminderSince", () => {
  it("reads the time the reminder was switched on", () => {
    expect(reminderSince('{"since":123}')).toBe(123);
  });

  it.each([null, "", "null", "{}", '{"since":"123"}', "not json", "[1]"])("is off for %j", (raw) => {
    expect(reminderSince(raw)).toBeNull();
  });
});

describe("nextReminder", () => {
  it("is today if the time is still ahead, otherwise tomorrow", () => {
    expect(nextReminder("23:00", at(10, 22, 59))).toEqual(at(10, 23));
    expect(nextReminder("23:00", at(10, 23))).toEqual(at(11, 23)); // strictly after now
    expect(nextReminder("00:30", at(10, 23))).toEqual(at(11, 0, 30));
  });

  it("crosses the year end", () => {
    expect(nextReminder("22:00", new Date(2026, 11, 31, 23))).toEqual(new Date(2027, 0, 1, 22));
  });

  it("is null for an invalid time", () => {
    expect(nextReminder("", at(10, 1))).toBeNull();
    expect(nextReminder("24:00", at(10, 1))).toBeNull();
  });
});

describe("dueReminder", () => {
  const on = { since: at(1, 0).getTime(), last: null };

  it("fires from the bedtime until the grace period ends", () => {
    expect(GRACE_MINUTES).toBe(15);
    expect(dueReminder("23:00", at(10, 22, 59, 59), on)).toBeNull();
    expect(dueReminder("23:00", at(10, 23), on)).toBe("2026-12-10 23:00");
    expect(dueReminder("23:00", at(10, 23, 15), on)).toBe("2026-12-10 23:00");
    expect(dueReminder("23:00", at(10, 23, 15, 1), on)).toBeNull();
  });

  it("fires once per occurrence, and again the next night", () => {
    const last = "2026-12-10 23:00";
    expect(dueReminder("23:00", at(10, 23, 5), { ...on, last })).toBeNull();
    expect(dueReminder("23:00", at(11, 23, 5), { ...on, last })).toBe("2026-12-11 23:00");
  });

  it("files a bedtime just before midnight under the day it belonged to", () => {
    expect(dueReminder("23:55", at(11, 0, 5), on)).toBe("2026-12-10 23:55");
    expect(dueReminder("23:55", at(11, 0, 5), { ...on, last: "2026-12-10 23:55" })).toBeNull();
  });

  it("never fires for a time before it was switched on", () => {
    expect(dueReminder("23:00", at(10, 23, 5), { since: at(10, 23, 1).getTime(), last: null })).toBeNull();
  });

  it("is quiet for an invalid bedtime", () => {
    expect(dueReminder("", at(10, 23), on)).toBeNull();
  });
});

describe("escapeIcs", () => {
  it("escapes backslash, semicolon, comma and every kind of newline", () => {
    expect(escapeIcs("a\\b;c,d\r\ne\nf\rg")).toBe("a\\\\b\\;c\\,d\\ne\\nf\\ng");
  });
});

describe("foldIcsLine", () => {
  const unfold = (s: string) => s.replaceAll("\r\n ", "");

  it("leaves a 75-byte line alone and folds a 76-byte one", () => {
    expect(foldIcsLine("a".repeat(75))).toBe("a".repeat(75));
    expect(foldIcsLine("a".repeat(76))).toBe(`${"a".repeat(75)}\r\n a`);
  });

  it.each(["ঘুমের প্রস্তুতির সময় ".repeat(12), "🌙".repeat(60), `SUMMARY:${"a".repeat(300)}`])(
    "keeps every physical line within 75 bytes without breaking characters",
    (line) => {
      const folded = foldIcsLine(line);
      for (const part of folded.split("\r\n")) {
        expect(bytes(part)).toBeLessThanOrEqual(75);
        expect(part).not.toMatch(/\p{Surrogate}/u);
      }
      expect(unfold(folded)).toBe(line);
    },
  );
});

describe("reminderIcs", () => {
  const title = "ঘুমের প্রস্তুতির সময় 🌙";
  const description = "দিনের কাজ রেখে ঘুমের প্রস্তুতি নেওয়ার জন্য Unwind-এর একটি কোমল স্মরণিকা, রোজ; ধীরে।";
  const ics = reminderIcs({ bedtime: "23:05", title, description, now: at(10, 12) })!;
  const lines = ics.replaceAll("\r\n ", "").split("\r\n");

  it("uses CRLF everywhere, including the end", () => {
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });

  it("folds by bytes, so long Bangla stays within the limit", () => {
    for (const part of ics.split("\r\n")) expect(bytes(part)).toBeLessThanOrEqual(75);
    expect(lines).toContain(`SUMMARY:${title}`);
    expect(lines).toContain(`DESCRIPTION:${escapeIcs(description)}`);
  });

  it("repeats daily from the next bedtime, in floating local time", () => {
    expect(lines).toContain("DTSTART:20261210T230500"); // no Z and no TZID
    expect(lines).toContain("RRULE:FREQ=DAILY");
    expect(lines).toContain("DURATION:PT15M");
    expect(lines.find((l) => l.startsWith("DTSTAMP:"))).toMatch(/^DTSTAMP:\d{8}T\d{6}Z$/);
  });

  it("starts tomorrow when tonight's time has passed", () => {
    const late = reminderIcs({ bedtime: "23:05", title, description, now: at(10, 23, 30) })!;
    expect(late).toContain("DTSTART:20261211T230500");
  });

  it("has one alarm inside the one event", () => {
    const order = ["BEGIN:VCALENDAR", "BEGIN:VEVENT", "BEGIN:VALARM", "END:VALARM", "END:VEVENT", "END:VCALENDAR"];
    expect(lines.filter((l) => /^(BEGIN|END):/.test(l))).toEqual(order);
    const alarm = lines.slice(lines.indexOf("BEGIN:VALARM"), lines.indexOf("END:VALARM"));
    expect(alarm).toEqual(["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${title}`, "TRIGGER:PT0M"]);
  });

  it("is null for an invalid bedtime", () => {
    expect(reminderIcs({ bedtime: "", title, description })).toBeNull();
  });
});
