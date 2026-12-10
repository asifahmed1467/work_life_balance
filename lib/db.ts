/** Guest-mode storage (IndexedDB). Free text such as the brain dump is never stored. */
import Dexie, { type EntityTable } from "dexie";
import type { Hours } from "./balance";
import { eveningDateKey, wakeDateKey } from "./dates";
import { allPrefs, clearPrefs } from "./preferences";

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

/** One row per day for the balance tools and the water count. */
export type DayLog = {
  date: string; // local "YYYY-MM-DD"
  hours?: Hours;
  shutdownDone?: boolean;
  water?: number; // glasses
};

export type ChallengeProgress = {
  id: string;
  startedAt: string; // local "YYYY-MM-DD"
  done: string[]; // days on which the task was ticked
};

export const db = new Dexie("unwind") as Dexie & {
  profile: EntityTable<Profile, "id">;
  sleepLogs: EntityTable<SleepLog, "date">;
  moodLogs: EntityTable<MoodLog, "id">;
  dayLogs: EntityTable<DayLog, "date">;
  challenges: EntityTable<ChallengeProgress, "id">;
};

db.version(1).stores({
  profile: "id",
  sleepLogs: "date",
  moodLogs: "++id, date",
});

db.version(2).stores({ dayLogs: "date", challenges: "id" });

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

export async function updateDayLog(date: string, patch: Partial<Omit<DayLog, "date">>): Promise<void> {
  await db.transaction("rw", db.dayLogs, async () => {
    const current = (await db.dayLogs.get(date)) ?? { date };
    await db.dayLogs.put({ ...current, ...patch, date });
  });
}

export async function startChallenge(id: string, today: string): Promise<void> {
  await db.transaction("rw", db.challenges, async () => {
    if (!(await db.challenges.get(id))) await db.challenges.put({ id, startedAt: today, done: [] });
  });
}

/** Ticks or unticks today. */
export async function toggleChallengeDay(id: string, today: string): Promise<void> {
  await db.transaction("rw", db.challenges, async () => {
    const current = await db.challenges.get(id);
    if (!current) return;
    const done = current.done.includes(today)
      ? current.done.filter((d) => d !== today)
      : [...current.done, today];
    await db.challenges.put({ ...current, done });
  });
}

export type DataExport = {
  app: "unwind";
  version: 1;
  exportedAt: string;
  profile: Profile[];
  sleepLogs: SleepLog[];
  moodLogs: MoodLog[];
  dayLogs: DayLog[];
  challenges: ChallengeProgress[];
  preferences: Record<string, string>; // reminder, focus timer and sky theme choices
};

/** Everything stored about the user, ready for JSON.stringify. */
export async function exportAllData(): Promise<DataExport> {
  return db.transaction("r", db.tables, async () => ({
    app: "unwind" as const,
    version: 1 as const,
    exportedAt: new Date().toISOString(),
    profile: await db.profile.toArray(),
    sleepLogs: await db.sleepLogs.toArray(),
    moodLogs: await db.moodLogs.toArray(),
    dayLogs: await db.dayLogs.toArray(),
    challenges: await db.challenges.toArray(),
    preferences: allPrefs(),
  }));
}

/** Empties every table and removes the preferences above. Language and day/night theme are kept. */
export async function deleteAllData(): Promise<void> {
  await db.transaction("rw", db.tables, async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
  });
  clearPrefs();
}
