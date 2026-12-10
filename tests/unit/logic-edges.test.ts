import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { eveningDateKey, lastDayKeys, localDateKey, wakeDateKey } from "@/lib/dates";
import {
  DEFAULT_PROFILE,
  db,
  deleteAllData,
  getProfile,
  markWindDownUsed,
  saveEveningCheckIn,
  saveProfile,
  upsertSleepLog,
  type MoodLog,
  type SleepLog,
} from "@/lib/db";
import { pickTips } from "@/lib/guide";
import { displayTime } from "@/lib/sleep-math";
import { isNight, THEME_KEY, themeInitScript } from "@/lib/theme";

const at = (hour: number, minute = 0, day = 11) => new Date(2026, 11, day, hour, minute);
const today = at(10);

const sleep = (day: number, patch: Partial<SleepLog> = {}): SleepLog => ({
  date: localDateKey(at(10, 0, day)),
  windDownUsed: false,
  updatedAt: 0,
  ...patch,
});
const mood = (day: number, patch: Partial<MoodLog> = {}): MoodLog => ({
  date: localDateKey(at(10, 0, day)),
  timestamp: 0,
  mood: 3,
  energy: 3,
  stress: 3,
  ...patch,
});
const ids = (sleepLogs: SleepLog[], moodLogs: MoodLog[]) =>
  pickTips({ sleepLogs, moodLogs, profile: null, today }).map((t) => t.id);

describe("day keys", () => {
  it("switches the wake date at noon", () => {
    expect(wakeDateKey(at(11, 59))).toBe("2026-12-11");
    expect(wakeDateKey(at(12))).toBe("2026-12-12");
  });

  it("keeps an evening check-in on the old day until 4 AM", () => {
    expect(eveningDateKey(at(3, 59))).toBe("2026-12-10");
    expect(eveningDateKey(at(4))).toBe("2026-12-11");
  });

  it("lists days oldest first across a month boundary", () => {
    expect(lastDayKeys(3, new Date(2027, 0, 1))).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
  });
});

describe("theme", () => {
  it("is night from 18:00 to 05:59 unless chosen by hand", () => {
    expect([5, 6, 17, 18].map((h) => isNight("auto", at(h)))).toEqual([true, false, false, true]);
    expect(isNight("day", at(1))).toBe(false);
    expect(isNight("night", at(12))).toBe(true);
  });

  it("has a pre-paint script that reads the same storage key and hours", () => {
    expect(themeInitScript).toContain(THEME_KEY);
    expect(themeInitScript).toContain("h>=18||h<6");
  });
});

describe("displayTime", () => {
  it("shows 12-hour English and Bangla digits, and passes bad input through", () => {
    expect(displayTime("23:05", "en")).toBe("11:05 PM");
    expect(displayTime("00:00", "en")).toBe("12:00 AM");
    expect(displayTime("23:05", "bn")).toMatch(/১১:০৫/);
    expect(displayTime("", "en")).toBe("");
  });
});

describe("journal storage", () => {
  beforeEach(deleteAllData);

  it("returns null before anything is saved, then fills defaults", async () => {
    expect(await getProfile()).toBeNull();
    await saveProfile({ language: "bn" });
    expect(await getProfile()).toMatchObject({ language: "bn", wakeTime: DEFAULT_PROFILE.wakeTime });
  });

  it("changes a morning answer without adding a second row", async () => {
    await upsertSleepLog("2026-12-11", { quality: 2, hoursSlept: 5 });
    await upsertSleepLog("2026-12-11", { quality: 4 });
    expect(await db.sleepLogs.count()).toBe(1);
    expect(await db.sleepLogs.get("2026-12-11")).toMatchObject({ quality: 4, hoursSlept: 5 });
  });

  it("files an 11 PM wind-down under tomorrow morning", async () => {
    await markWindDownUsed(at(23));
    expect((await db.sleepLogs.get("2026-12-12"))?.windDownUsed).toBe(true);
  });

  it("replaces tonight's evening check-in when saved again after midnight", async () => {
    await saveEveningCheckIn({ mood: 2, energy: 2, stress: 4 }, at(23));
    await saveEveningCheckIn({ mood: 4, energy: 3, stress: 2 }, at(1, 0, 12));
    const rows = await db.moodLogs.toArray();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ date: "2026-12-11", mood: 4 });
  });
});

describe("pickTips edges", () => {
  it("flags short sleep only with at least two nights under 6 hours", () => {
    expect(ids([sleep(11, { hoursSlept: 4 })], [])).not.toContain("short-sleep");
    expect(ids([sleep(10, { hoursSlept: 5 }), sleep(11, { hoursSlept: 5.5 })], [])).toContain("short-sleep");
  });

  it("flags low mood after three low days in a week", () => {
    expect(ids([], [mood(9, { mood: 2 }), mood(10, { mood: 1 })])).not.toContain("low-mood");
    expect(ids([], [mood(8, { mood: 2 }), mood(9, { mood: 2 }), mood(10, { mood: 1 })])).toContain("low-mood");
  });

  it("flags low energy and long screen time from the latest check-in", () => {
    expect(ids([], [mood(11, { energy: 1, screenTimeEstimate: 200 })])).toEqual(
      expect.arrayContaining(["low-energy", "screen-time"]),
    );
  });

  it("ignores a check-in older than two days", () => {
    expect(ids([], [mood(7, { stress: 5 })])).not.toContain("stress");
  });

  it("puts the chosen struggle before the general tips", () => {
    const profile = { ...DEFAULT_PROFILE, mainStruggle: "scrolling" as const };
    expect(pickTips({ sleepLogs: [], moodLogs: [], profile, today })[0].id).toBe("struggle-scrolling");
  });
});
