import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import {
  db,
  deleteAllData,
  exportAllData,
  getProfile,
  markWindDownUsed,
  saveEveningCheckIn,
  saveProfile,
  upsertSleepLog,
} from "./db";

beforeEach(deleteAllData);

describe("db", () => {
  it("merges profile updates", async () => {
    expect(await getProfile()).toBeNull();
    await saveProfile({ wakeTime: "06:30" });
    await saveProfile({ targetBedtime: "23:15" });
    expect(await getProfile()).toMatchObject({ wakeTime: "06:30", targetBedtime: "23:15" });
  });

  it("keeps the wind-down flag when the morning check-in is added", async () => {
    await markWindDownUsed(new Date(2026, 11, 9, 23, 0));
    await upsertSleepLog("2026-12-10", { quality: 4, hoursSlept: 7.5 });
    expect(await db.sleepLogs.toArray()).toMatchObject([
      { date: "2026-12-10", quality: 4, hoursSlept: 7.5, windDownUsed: true },
    ]);
  });

  it("files a 1 AM wind-down under the same morning", async () => {
    await markWindDownUsed(new Date(2026, 11, 10, 1, 0));
    expect((await db.sleepLogs.toArray())[0].date).toBe("2026-12-10");
  });

  it("keeps one evening check-in per local day", async () => {
    await saveEveningCheckIn({ mood: 2, energy: 2, stress: 4 }, new Date(2026, 11, 9, 22, 0));
    await saveEveningCheckIn({ mood: 3, energy: 2, stress: 3 }, new Date(2026, 11, 10, 0, 30));
    expect(await db.moodLogs.toArray()).toMatchObject([{ date: "2026-12-09", mood: 3 }]);
  });

  it("exports and deletes everything", async () => {
    await saveProfile({ wakeTime: "08:00" });
    await upsertSleepLog("2026-12-10", { quality: 3 });
    const data = JSON.parse(JSON.stringify(await exportAllData()));
    expect(data.profile).toHaveLength(1);
    expect(data.sleepLogs).toHaveLength(1);
    await deleteAllData();
    const empty = await exportAllData();
    expect([empty.profile, empty.sleepLogs, empty.moodLogs]).toEqual([[], [], []]);
  });
});
