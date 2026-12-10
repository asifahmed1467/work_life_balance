import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/content/articles";
import { CHALLENGES } from "@/content/challenges";
import { adjustHours, countdown, mealTimes, NO_HOURS, totalHours } from "@/lib/balance";
import { challengeState } from "@/lib/challenges";

describe("balance wheel", () => {
  it("never goes below zero or past a 24 hour day", () => {
    expect(adjustHours(NO_HOURS, "work", -1).work).toBe(0);
    const full = adjustHours(NO_HOURS, "work", 30);
    expect(totalHours(full)).toBe(24);
    expect(totalHours(adjustHours(full, "rest", 1))).toBe(24);
    expect(adjustHours(full, "work", -1).work).toBe(23);
  });
});

describe("focus countdown", () => {
  it("rounds up and never shows a negative time", () => {
    expect(countdown(25 * 60_000)).toBe("25:00");
    expect(countdown(59_001)).toBe("01:00");
    expect(countdown(-500)).toBe("00:00");
  });

  it("uses Bangla digits in Bangla", () => {
    expect(countdown(25 * 60_000, "bn")).toBe("২৫:০০");
  });
});

describe("meal times", () => {
  it("ends dinner two to three hours before bed, across midnight", () => {
    expect(mealTimes("07:00", "01:00")).toEqual({
      breakfast: "08:00",
      lunch: "13:00",
      dinnerFrom: "22:00",
      dinnerBy: "23:00",
    });
    expect(mealTimes("", "23:00")).toBeNull();
  });
});

describe("challenges", () => {
  it("has a task for every day", () => {
    expect(CHALLENGES.map((c) => c.tasks.length)).toEqual([7, 21]);
  });

  it("keeps today's task on screen after it is ticked", () => {
    expect(challengeState({ done: ["a"] }, 7, "b")).toMatchObject({ taskIndex: 1, doneToday: false });
    expect(challengeState({ done: ["a", "b"] }, 7, "b")).toMatchObject({ taskIndex: 1, doneToday: true });
  });

  it("fills the moon once a week and finishes on the last day", () => {
    const done = (n: number) => ({ done: Array.from({ length: n }, (_, i) => String(i)) });
    expect(challengeState(done(7), 21, "x").moon).toBe(7);
    expect(challengeState(done(8), 21, "x").moon).toBe(1);
    expect(challengeState(done(7), 7, "x").finished).toBe(true);
  });
});

describe("articles", () => {
  it("are all saved for offline reading", () => {
    const worker = readFileSync("public/sw.js", "utf8");
    for (const { slug } of ARTICLES) expect(worker).toContain(`"/learn/${slug}"`);
  });

  it("each have sources and Bangla text", () => {
    for (const a of ARTICLES) {
      expect(a.sources.length, a.slug).toBeGreaterThan(0);
      for (const [, bn] of [a.title, a.step, ...a.paragraphs]) expect(bn).toMatch(/[ঀ-৿]/);
    }
  });
});
