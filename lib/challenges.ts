/** Progress rules for the detox challenges. Missing a day never resets anything. */
export type Progress = { done: string[] };

export function challengeState({ done }: Progress, days: number, today: string) {
  const doneToday = done.includes(today);
  const count = Math.min(done.length, days);
  // Today's task stays on screen after it is ticked.
  const taskIndex = Math.min(done.filter((d) => d !== today).length, days - 1);
  // The moon fills over each week, and stays full on the day a week completes.
  const moon = count === 0 ? 0 : ((count - 1) % 7) + 1;
  return { count, doneToday, taskIndex, moon, finished: count >= days };
}
