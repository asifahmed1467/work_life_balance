import { describe, expect, it } from "vitest";
import { bedtimesFor, caffeineCutoff, closestToGoal, formatMinutes, parseTime } from "@/lib/sleep-math";

describe("bedtimesFor", () => {
  it("subtracts whole cycles plus 15 minutes", () => {
    expect(bedtimesFor("07:00").map((b) => b.time)).toEqual(["21:45", "23:15", "00:45", "02:15"]);
  });

  it("wraps around midnight", () => {
    expect(bedtimesFor("00:15", [1])[0].time).toBe("22:30");
    expect(bedtimesFor("09:45", [6])[0].time).toBe("00:30");
    expect(bedtimesFor("09:15", [6])[0].time).toBe("00:00");
  });

  it("reports sleep hours", () => {
    expect(bedtimesFor("07:00").map((b) => b.sleepHours)).toEqual([9, 7.5, 6, 4.5]);
  });

  it("returns nothing for an invalid time", () => {
    expect(bedtimesFor("")).toEqual([]);
    expect(bedtimesFor("25:00")).toEqual([]);
  });
});

describe("helpers", () => {
  it("parses and formats", () => {
    expect(parseTime("23:59")).toBe(1439);
    expect(parseTime("7:60")).toBeNull();
    expect(formatMinutes(-15)).toBe("23:45");
    expect(formatMinutes(1440)).toBe("00:00");
  });

  it("puts the caffeine cutoff 8 hours before bed, across midnight", () => {
    expect(caffeineCutoff("23:15")).toBe("15:15");
    expect(caffeineCutoff("00:45")).toBe("16:45");
    expect(caffeineCutoff("")).toBeNull();
  });

  it("picks the option closest to the goal", () => {
    expect(closestToGoal(bedtimesFor("07:00"), 7)?.cycles).toBe(5);
    expect(closestToGoal(bedtimesFor("07:00"), 9)?.cycles).toBe(6);
  });
});
