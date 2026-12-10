import { describe, expect, it } from "vitest";
import { displayTime } from "./sleep-math";

describe("displayTime", () => {
  it("keeps AM and PM in English", () => {
    // Newer ICU puts a narrow no-break space before PM.
    expect(displayTime("22:45", "en").replace(/\s/g, " ")).toBe("10:45 PM");
  });

  it("names the part of the day in Bangla, with Bangla digits and no AM or PM", () => {
    expect(displayTime("22:45", "bn")).toBe("রাত ১০:৪৫");
    expect(displayTime("00:45", "bn")).toBe("রাত ১২:৪৫");
    expect(displayTime("15:05", "bn")).toBe("বিকাল ৩:০৫");
  });

  it("changes the day period at the right hour", () => {
    const period = (time: string) => displayTime(time, "bn").split(" ")[0];
    const edges = ["03:59", "04:00", "05:59", "06:00", "11:59", "12:00", "14:59", "15:00", "17:59", "18:00", "19:59", "20:00"];
    expect(edges.map(period)).toEqual([
      "রাত", "ভোর", "ভোর", "সকাল", "সকাল", "দুপুর", "দুপুর", "বিকাল", "বিকাল", "সন্ধ্যা", "সন্ধ্যা", "রাত",
    ]);
  });

  it("returns an invalid value unchanged", () => {
    expect(displayTime("", "bn")).toBe("");
  });
});
