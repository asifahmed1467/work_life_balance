import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import content from "@/content/tips.json";
import { lastDayKeys, localDateKey } from "@/lib/dates";
import {
  db,
  deleteAllData,
  exportAllData,
  saveEveningCheckIn,
  saveProfile,
  upsertSleepLog,
  type MainStruggle,
  type MoodLog,
  type SleepLog,
} from "@/lib/db";
import { pickTips, windDownGain } from "@/lib/guide";

const today = new Date(2026, 11, 11, 10, 0);
const key = (day: number) => localDateKey(new Date(2026, 11, day, 10, 0));
const sleep = (day: number, patch: Partial<SleepLog> = {}): SleepLog => ({
  date: key(day),
  windDownUsed: false,
  updatedAt: 0,
  ...patch,
});
const mood = (day: number, patch: Partial<MoodLog> = {}): MoodLog => ({
  date: key(day),
  timestamp: 0,
  mood: 3,
  energy: 3,
  stress: 3,
  ...patch,
});
const ids = (sleepLogs: SleepLog[] = [], moodLogs: MoodLog[] = []) =>
  pickTips({ sleepLogs, moodLogs, profile: null, today }).map((t) => t.id);

describe("tips content", () => {
  const tipIds = content.tips.map((t) => t.id);

  it("has unique ids", () => {
    expect(new Set(tipIds).size).toBe(tipIds.length);
  });

  it("has a tip for every rule and every struggle", () => {
    const struggles: MainStruggle[] = ["scrolling", "stress", "work", "diet"];
    expect(tipIds).toEqual(
      expect.arrayContaining([
        "rough-nights", "short-sleep", "low-mood", "stress", "low-energy",
        "screen-time", "wind-down-helps", "good-streak", "same-wake", "morning-light",
        ...struggles.map((s) => `struggle-${s}`),
      ]),
    );
  });

  it("keeps the Bangla fields in Bangla", () => {
    for (const tip of content.tips) {
      expect(tip.title.bn, tip.id).toMatch(/[ঀ-৿]/);
      expect(tip.body.bn, tip.id).toMatch(/[ঀ-৿]/);
    }
  });
});

describe("pickTips thresholds", () => {
  it("notices screen time from 180 minutes", () => {
    expect(ids([], [mood(11, { screenTimeEstimate: 179 })])).not.toContain("screen-time");
    expect(ids([], [mood(11, { screenTimeEstimate: 180 })])).toContain("screen-time");
  });

  it("counts a week as today and the six days before", () => {
    const low = (day: number) => mood(day, { mood: 1 });
    expect(ids([], [low(5), low(6), low(7)])).toContain("low-mood");
    expect(ids([], [low(4), low(6), low(7)])).not.toContain("low-mood");
  });

  it("counts low morning moods, once per day", () => {
    const low = (day: number) => sleep(day, { mood: 1 });
    expect(ids([low(9), low(10), low(11)])).toContain("low-mood");
    expect(ids([low(10), low(11)], [mood(11, { mood: 1 })])).not.toContain("low-mood");
  });

  it("does not call exactly six hours short", () => {
    expect(ids([sleep(10, { hoursSlept: 6 }), sleep(11, { hoursSlept: 6 })])).not.toContain("short-sleep");
  });

  it("praises three good nights", () => {
    const nights = [9, 10, 11].map((d) => sleep(d, { quality: 4, hoursSlept: 8 }));
    expect(ids(nights)).toContain("good-streak");
  });

  it("does not depend on the order of the logs or change them", () => {
    const logs = [sleep(11, { hoursSlept: 5 }), sleep(9, { hoursSlept: 9 }), sleep(10, { hoursSlept: 5 })];
    const copy = structuredClone(logs);
    expect(ids(logs)).toEqual(ids([...logs].reverse()));
    expect(logs).toEqual(copy);
  });

  it("ignores wind-down-only rows with no hours", () => {
    expect(windDownGain([sleep(10, { windDownUsed: true }), sleep(11, { windDownUsed: true })])).toBeUndefined();
  });
});

describe("journal data", () => {
  beforeEach(deleteAllData);

  it("finds exactly the last seven nights, the way the week chart queries", async () => {
    for (const day of [4, 5, 11, 12]) await upsertSleepLog(key(day), { quality: 3 });
    const days = lastDayKeys(7, today);
    const rows = await db.sleepLogs.where("date").between(days[0], days[6], true, true).toArray();
    expect(rows.map((r) => r.date)).toEqual([key(5), key(11)]);
  });

  // Guards new tables: anything added to the schema must also be exported and deleted.
  it("exports and deletes every table in the database", async () => {
    await saveProfile({ wakeTime: "07:00" });
    await upsertSleepLog(key(11), { quality: 3 });
    await saveEveningCheckIn({ mood: 3, energy: 3, stress: 3 }, today);

    const data = await exportAllData();
    for (const table of db.tables) {
      expect(Object.keys(data), `export is missing ${table.name}`).toContain(table.name);
    }

    await deleteAllData();
    for (const table of db.tables) expect(await table.count(), table.name).toBe(0);
  });
});
