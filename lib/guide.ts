/** Rule-based tip selection for the virtual guide. General wellbeing only, never diagnosis. */
import content from "@/content/tips.json";
import { addDays, localDateKey } from "./dates";
import type { MoodLog, Profile, SleepLog } from "./db";

export type Tip = (typeof content.tips)[number];

export type GuideData = {
  sleepLogs: SleepLog[];
  moodLogs: MoodLog[];
  profile: Profile | null;
  today?: Date;
};

const GENERAL = ["same-wake", "morning-light"];

const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

/** Ratings for the three consecutive nights ending today (or yesterday if today is not logged). */
function lastThreeQualities(sleepLogs: SleepLog[], today: Date): number[] {
  const byDate = new Map(sleepLogs.map((log) => [log.date, log.quality]));
  const end = byDate.get(localDateKey(today)) ? today : addDays(today, -1);
  const qualities = [0, 1, 2].map((i) => byDate.get(localDateKey(addDays(end, -i))));
  return qualities.every((q) => q !== undefined) ? (qualities as number[]) : [];
}

/** Extra hours slept on wind-down nights; undefined until there are two nights of each. */
export function windDownGain(sleepLogs: SleepLog[]): number | undefined {
  const hoursWhere = (used: boolean) =>
    sleepLogs.flatMap((l) => (l.windDownUsed === used && l.hoursSlept !== undefined ? [l.hoursSlept] : []));
  const withWindDown = hoursWhere(true);
  const without = hoursWhere(false);
  if (withWindDown.length < 2 || without.length < 2) return undefined;
  return average(withWindDown) - average(without);
}

/** Matching tips, most relevant first. Always returns at least the general ones. */
export function pickTips({ sleepLogs, moodLogs, profile, today = new Date() }: GuideData): Tip[] {
  const ids: string[] = [];
  const weekAgo = localDateKey(addDays(today, -6));
  const twoDaysAgo = localDateKey(addDays(today, -2));

  const nights = lastThreeQualities(sleepLogs, today);
  if (nights.length && nights.every((q) => q <= 2)) ids.push("rough-nights");

  const week = sleepLogs.filter((l) => l.date >= weekAgo).sort((a, b) => a.date.localeCompare(b.date));
  const hours = week.flatMap((l) => (l.hoursSlept === undefined ? [] : [l.hoursSlept]));
  const recentHours = hours.slice(-3);
  if (recentHours.length >= 2 && average(recentHours) < 6) ids.push("short-sleep");

  const moods = moodLogs.filter((l) => l.date >= weekAgo).sort((a, b) => a.date.localeCompare(b.date));
  // Evening and morning check-ins both count; a day with both counts once.
  const lowDays = new Set(
    [...moods, ...week].flatMap((l) => (l.mood !== undefined && l.mood <= 2 ? [l.date] : [])),
  );
  if (lowDays.size >= 3) ids.push("low-mood");

  const latest = moods.at(-1);
  if (latest && latest.date >= twoDaysAgo) {
    if (latest.stress >= 4) ids.push("stress");
    if (latest.energy <= 2) ids.push("low-energy");
    if ((latest.screenTimeEstimate ?? 0) >= 180) ids.push("screen-time");
  }

  if ((windDownGain(week) ?? 0) >= 0.5) ids.push("wind-down-helps");

  if (nights.length && nights.every((q) => q >= 4)) ids.push("good-streak");
  if (profile?.mainStruggle) ids.push(`struggle-${profile.mainStruggle}`);
  ids.push(...GENERAL);

  return ids.flatMap((id) => content.tips.filter((tip) => tip.id === id));
}
