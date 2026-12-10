import { describe, expect, it } from "vitest";
import { windDownStreak } from "./streak";

const used = (...dates: string[]) => dates.map((date) => ({ date, windDownUsed: true }));
const evening = new Date(2026, 11, 10, 22, 0); // tonight is filed under 12-11
const morning = new Date(2026, 11, 10, 8, 0); // last night is filed under 12-10

describe("windDownStreak", () => {
  it("is zero with no wind-downs", () => {
    expect(windDownStreak([], evening)).toBe(0);
    expect(windDownStreak([{ date: "2026-12-10", windDownUsed: false }], morning)).toBe(0);
  });

  it("includes tonight once the wind-down is done", () => {
    expect(windDownStreak(used("2026-12-09", "2026-12-10", "2026-12-11"), evening)).toBe(3);
  });

  it("is not ended by tonight still being open", () => {
    expect(windDownStreak(used("2026-12-09", "2026-12-10"), evening)).toBe(2);
    expect(windDownStreak(used("2026-12-08", "2026-12-09"), morning)).toBe(2);
  });

  it("counts only the consecutive run, in any order", () => {
    expect(windDownStreak(used("2026-12-10", "2026-12-07", "2026-12-09", "2026-12-06"), morning)).toBe(2);
    expect(windDownStreak(used("2026-12-07"), morning)).toBe(0);
  });

  it("treats a night logged without a wind-down as a gap", () => {
    const logs = [...used("2026-12-08", "2026-12-10"), { date: "2026-12-09", windDownUsed: false }];
    expect(windDownStreak(logs, morning)).toBe(1);
  });

  it("crosses month and year boundaries on local dates", () => {
    const now = new Date(2027, 0, 1, 1, 0); // 1 AM belongs to Jan 1
    expect(windDownStreak(used("2026-12-30", "2026-12-31", "2027-01-01"), now)).toBe(3);
  });

  it("runs past a week", () => {
    const dates = Array.from({ length: 10 }, (_, i) => `2026-12-${String(i + 1).padStart(2, "0")}`);
    expect(windDownStreak(used(...dates), morning)).toBe(10);
  });
});
