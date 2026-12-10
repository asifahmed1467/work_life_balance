/** Guest-mode storage (IndexedDB). Free text such as the brain dump is never stored. */
import Dexie, { type EntityTable } from "dexie";
import { eveningDateKey, wakeDateKey } from "./dates";

export type MainStruggle = "scrolling" | "stress" | "work" | "diet";
export type WorkType = "student" | "office" | "remote" | "shift";
export type Rating = 1 | 2 | 3 | 4 | 5;

export type Profile = {
  id: "me";
  wakeTime: string; // "07:00"
  targetBedtime?: string; // "23:00"
  sleepGoalHours: number;
  mainStruggle?: MainStruggle;
  workType?: WorkType;
  language: "en" | "bn";
  updatedAt: number;
};

/** One row per night, keyed by the local date of the morning you woke up. */
export type SleepLog = {
  date: string; // "YYYY-MM-DD"
  quality?: Rating; // absent until the morning check-in
  hoursSlept?: number;
  mood?: Rating; // optional, from the morning check-in
  windDownUsed: boolean;
  updatedAt: number;
};

export type MoodLog = {
  id?: number;
  date: string; // local "YYYY-MM-DD"
  timestamp: number;
  mood: Rating;
  energy: Rating;
  stress: Rating;
  screenTimeEstimate?: number; // minutes
};

export const db = new Dexie("unwind") as Dexie & {
  profile: EntityTable<Profile, "id">;
  sleepLogs: EntityTable<SleepLog, "date">;
  moodLogs: EntityTable<MoodLog, "id">;
};

db.version(1).stores({
  profile: "id",
  sleepLogs: "date",
  moodLogs: "++id, date",
});

export const DEFAULT_PROFILE: Profile = {
  id: "me",
  wakeTime: "07:00",
  sleepGoalHours: 8,
  language: "en",
  updatedAt: 0,
};

/** null (not undefined) when nothing is saved, so live queries can tell it from "loading". */
export async function getProfile(): Promise<Profile | null> {
  return (await db.profile.get("me")) ?? null;
}

export async function saveProfile(patch: Partial<Omit<Profile, "id" | "updatedAt">>): Promise<void> {
  await db.transaction("rw", db.profile, async () => {
    const current = (await db.profile.get("me")) ?? DEFAULT_PROFILE;
    await db.profile.put({ ...current, ...patch, id: "me", updatedAt: Date.now() });
  });
}

export async function upsertSleepLog(
  date: string,
  patch: Partial<Omit<SleepLog, "date" | "updatedAt">>,
): Promise<void> {
  await db.transaction("rw", db.sleepLogs, async () => {
    const current = (await db.sleepLogs.get(date)) ?? { date, windDownUsed: false };
    await db.sleepLogs.put({ ...current, ...patch, date, updatedAt: Date.now() });
  });
}

export function markWindDownUsed(now: Date = new Date()): Promise<void> {
  return upsertSleepLog(wakeDateKey(now), { windDownUsed: true });
}

/** One evening check-in per day: saving again replaces it. */
export async function saveEveningCheckIn(
  values: Pick<MoodLog, "mood" | "energy" | "stress" | "screenTimeEstimate">,
  now: Date = new Date(),
): Promise<void> {
  const date = eveningDateKey(now);
  await db.transaction("rw", db.moodLogs, async () => {
    const existing = await db.moodLogs.where("date").equals(date).first();
    await db.moodLogs.put({ ...values, id: existing?.id, date, timestamp: now.getTime() });
  });
}

export type DataExport = {
  app: "unwind";
  version: 1;
  exportedAt: string;
  profile: Profile[];
  sleepLogs: SleepLog[];
  moodLogs: MoodLog[];
};

/** Everything stored about the user, ready for JSON.stringify. */
export async function exportAllData(): Promise<DataExport> {
  return db.transaction("r", db.profile, db.sleepLogs, db.moodLogs, async () => ({
    app: "unwind" as const,
    version: 1 as const,
    exportedAt: new Date().toISOString(),
    profile: await db.profile.toArray(),
    sleepLogs: await db.sleepLogs.toArray(),
    moodLogs: await db.moodLogs.toArray(),
  }));
}

/** Empties every table. Language and theme preferences (localStorage) are not touched. */
export async function deleteAllData(): Promise<void> {
  await db.transaction("rw", db.profile, db.sleepLogs, db.moodLogs, async () => {
    await Promise.all([db.profile.clear(), db.sleepLogs.clear(), db.moodLogs.clear()]);
  });
}
