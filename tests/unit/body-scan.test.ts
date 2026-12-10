import { describe, expect, it } from "vitest";
import { BODY_REGIONS, BODY_SCAN_SECONDS, scanPosition, secondsPerRegion } from "@/lib/body-scan";

describe("body scan", () => {
  it("has six regions from head to feet, each with Bangla text", () => {
    expect(BODY_REGIONS).toHaveLength(6);
    expect(BODY_REGIONS[0].en).toBe("Head");
    expect(BODY_REGIONS[5].en).toBe("Feet");
    for (const r of BODY_REGIONS) {
      for (const bn of [r.bn, r.cueBn]) expect(bn).toMatch(/[ঀ-৿]/);
    }
  });

  it("takes 90 seconds in the 5-minute routine and 180 in the 10-minute one", () => {
    expect(BODY_SCAN_SECONDS).toEqual({ 5: 90, 10: 180 });
    expect(secondsPerRegion(5)).toBe(15);
    expect(secondsPerRegion(10)).toBe(30);
  });

  it.each([5, 10] as const)("moves on exactly at each boundary (%i minutes)", (routine) => {
    const each = secondsPerRegion(routine) * 1000;
    for (let i = 0; i < BODY_REGIONS.length; i++) {
      expect(scanPosition(i * each, routine)).toEqual({ region: i, done: false });
      expect(scanPosition((i + 1) * each - 1, routine)).toEqual({ region: i, done: false });
    }
  });

  it("is done only after the last region has had its full turn, and stays on the feet", () => {
    expect(scanPosition(90_000, 5)).toEqual({ region: 5, done: true });
    expect(scanPosition(3_600_000, 10)).toEqual({ region: 5, done: true });
  });

  it("treats a negative time (clock set back) as the start", () => {
    expect(scanPosition(-60_000, 5)).toEqual({ region: 0, done: false });
  });
});
