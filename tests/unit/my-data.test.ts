// "Download my data" and "Delete my data" cover the database and the localStorage choices.
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db, deleteAllData, exportAllData, startChallenge, saveProfile, updateDayLog } from "@/lib/db";
import { FOCUS_KEY } from "@/lib/focus";
import { allPrefs, PREF_PREFIXES, readPref, writePref } from "@/lib/preferences";
import { REMINDER_KEY, REMINDER_LAST_KEY } from "@/lib/reminders";
import { THEME_KEY } from "@/lib/theme";
import { SKY_THEME_KEY, SKY_UNLOCKED_KEY } from "@/components/animations/skyTheme";
import { fakeStorage } from "./fake-storage";

const OWN = [REMINDER_KEY, REMINDER_LAST_KEY, FOCUS_KEY, SKY_THEME_KEY, SKY_UNLOCKED_KEY];
const KEPT = ["unwind-language", THEME_KEY, "someone-else"];

beforeEach(() => {
  vi.stubGlobal("localStorage", fakeStorage(Object.fromEntries([...OWN, ...KEPT].map((k) => [k, `v:${k}`]))));
});
afterEach(() => vi.unstubAllGlobals());

describe("preferences", () => {
  it("covers reminder, focus and sky keys only", () => {
    expect(PREF_PREFIXES).toEqual(["unwind-reminder", "unwind-focus", "unwind-sky"]);
    expect(Object.keys(allPrefs()).sort()).toEqual([...OWN].sort());
  });

  it("writes and removes a value", () => {
    writePref(FOCUS_KEY, "x");
    expect(readPref(FOCUS_KEY)).toBe("x");
    writePref(FOCUS_KEY, null);
    expect(readPref(FOCUS_KEY)).toBeNull();
  });

  it("never throws when storage is blocked or missing", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(allPrefs()).toEqual({});
    expect(readPref(FOCUS_KEY)).toBeNull();
    expect(() => writePref(FOCUS_KEY, "x")).not.toThrow();
  });
});

describe("export and delete", () => {
  it("exports every table and the preferences, then removes them all", async () => {
    await saveProfile({ wakeTime: "06:00" });
    await db.sleepLogs.put({ date: "2026-12-10", windDownUsed: true, updatedAt: 1 });
    await db.moodLogs.put({ date: "2026-12-10", timestamp: 1 } as never);
    await updateDayLog("2026-12-10", { water: 2 });
    await startChallenge("phone-down-7", "2026-12-10");

    const data = await exportAllData();
    for (const table of db.tables) {
      expect(data[table.name as keyof typeof data], table.name).toBeDefined();
      expect(await table.count(), table.name).toBe(1);
    }
    for (const key of ["profile", "sleepLogs", "moodLogs", "dayLogs", "challenges"] as const) {
      expect(data[key], key).toHaveLength(1);
    }
    expect(data.preferences).toEqual(Object.fromEntries(OWN.map((k) => [k, `v:${k}`])));

    await deleteAllData();
    for (const table of db.tables) expect(await table.count(), table.name).toBe(0);
    expect(allPrefs()).toEqual({});
    for (const key of KEPT) expect(localStorage.getItem(key), key).toBe(`v:${key}`);
  });
});
