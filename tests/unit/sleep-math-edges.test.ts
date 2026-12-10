import { describe, expect, it } from "vitest";
import { bedtimesFor, caffeineCutoff, closestToGoal, displayTime, formatMinutes, parseTime } from "@/lib/sleep-math";

describe("parseTime edges", () => {
  it.each([
    ["00:00", 0],
    ["0:05", 5],
    ["07:30", 450],
    ["23:59", 1439],
  ])("accepts %s", (value, minutes) => {
    expect(parseTime(value)).toBe(minutes);
  });

  it.each(["", "24:00", "12:60", "7:5", "07:30:00", " 07:30", "7.30", "-1:00", "০৭:৩০"])("rejects %j", (value) => {
    expect(parseTime(value)).toBeNull();
  });
});

describe("wrapping around midnight", () => {
  it("wraps values more than a day out in either direction", () => {
    expect(formatMinutes(-1441)).toBe("23:59");
    expect(formatMinutes(2 * 1440 + 61)).toBe("01:01");
  });

  it("works for a midnight wake time", () => {
    expect(bedtimesFor("00:00").map((b) => b.time)).toEqual(["14:45", "16:15", "17:45", "19:15"]);
  });

  it("always lands one whole number of cycles plus 15 minutes before waking", () => {
    for (let wake = 0; wake < 1440; wake += 5) {
      for (const option of bedtimesFor(formatMinutes(wake))) {
        const gap = (wake - parseTime(option.time)! + 1440) % 1440;
        expect(gap).toBe(option.cycles * 90 + 15);
      }
    }
  });

  it("gives a caffeine cutoff on the same clock when bed is exactly 8 hours past midnight", () => {
    expect(caffeineCutoff("08:00")).toBe("00:00");
    expect(caffeineCutoff("07:59")).toBe("23:59");
    expect(caffeineCutoff("late")).toBeNull();
  });
});

describe("closestToGoal edges", () => {
  const options = bedtimesFor("07:00");

  it("returns nothing when there are no options", () => {
    expect(closestToGoal([], 8)).toBeUndefined();
  });

  it("prefers the longer sleep on a tie", () => {
    expect(closestToGoal(options, 8.25)?.sleepHours).toBe(9);
  });

  it("clamps to the ends for extreme goals", () => {
    expect(closestToGoal(options, 20)?.cycles).toBe(6);
    expect(closestToGoal(options, 0)?.cycles).toBe(3);
  });

  it("does not reorder the list it was given", () => {
    const before = options.map((o) => o.cycles);
    closestToGoal(options, 4.5);
    expect(options.map((o) => o.cycles)).toEqual(before);
  });
});

describe("displayTime edges", () => {
  it("shows noon as PM and leaves invalid text alone", () => {
    expect(displayTime("12:00", "en")).toBe("12:00 PM");
    expect(displayTime("nonsense", "bn")).toBe("nonsense");
  });
});
