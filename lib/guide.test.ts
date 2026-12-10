import { describe, expect, it } from "vitest";
import content from "@/content/tips.json";
import type { MoodLog, SleepLog } from "./db";
import { pickTips, windDownGain } from "./guide";

const today = new Date(2026, 11, 10, 9, 0);
const night = (date: string, quality: SleepLog["quality"], hoursSlept = 7, windDownUsed = false): SleepLog =>
  ({ date, quality, hoursSlept, windDownUsed, updatedAt: 0 });
const ids = (sleepLogs: SleepLog[], moodLogs: MoodLog[] = []) =>
  pickTips({ sleepLogs, moodLogs, profile: null, today }).map((t) => t.id);

describe("pickTips", () => {
  it("suggests sleep hygiene after three bad nights in a row", () => {
    expect(ids([night("2026-12-08", 2), night("2026-12-09", 1), night("2026-12-10", 2)])[0]).toBe("rough-nights");
  });

  it("still counts when today is not logged yet", () => {
    expect(ids([night("2026-12-07", 2), night("2026-12-08", 2), night("2026-12-09", 2)])[0]).toBe("rough-nights");
  });

  it("needs the nights to be consecutive", () => {
    expect(ids([night("2026-12-06", 2), night("2026-12-09", 1), night("2026-12-10", 2)])).not.toContain("rough-nights");
  });

  it("notices stress from a recent check-in", () => {
    const log: MoodLog = { date: "2026-12-09", timestamp: 0, mood: 3, energy: 3, stress: 5 };
    expect(ids([], [log])[0]).toBe("stress");
  });

  it("notices longer sleep on wind-down nights", () => {
    expect(
      ids([
        night("2026-12-07", 3, 6.5),
        night("2026-12-08", 3, 6.5),
        night("2026-12-09", 3, 8, true),
        night("2026-12-10", 3, 8, true),
      ]),
    ).toContain("wind-down-helps");
  });

  it("measures the wind-down difference only with two nights of each", () => {
    const logs = [night("2026-12-07", 3, 6), night("2026-12-08", 3, 7), night("2026-12-09", 3, 8, true)];
    expect(windDownGain(logs)).toBeUndefined();
    expect(windDownGain([...logs, night("2026-12-10", 3, 8, true)])).toBe(1.5);
  });

  it("falls back to general tips", () => {
    expect(ids([])).toEqual(["same-wake", "morning-light"]);
  });

  it("has English and Bangla text for every tip", () => {
    for (const tip of content.tips) {
      expect([tip.title.en, tip.title.bn, tip.body.en, tip.body.bn].every(Boolean)).toBe(true);
    }
  });
});
