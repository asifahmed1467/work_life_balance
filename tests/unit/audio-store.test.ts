// Sleep timer and play/stop logic, with howler replaced by a silent fake.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { preloadAudio, SOUNDS, useAudio } from "@/components/audio/store";

vi.mock("howler", () => {
  class Howl {
    level = 0;
    on = false;
    private once_ = new Map<string, () => void>();
    state() {
      return "loaded";
    }
    playing() {
      return this.on;
    }
    play() {
      this.on = true;
      this.once_.get("play")?.();
    }
    stop() {
      this.on = false;
    }
    volume(v?: number) {
      if (v !== undefined) this.level = v;
      return this.level;
    }
    fade(_from: number, to: number) {
      this.level = to;
      const done = this.once_.get("fade");
      this.once_.delete("fade");
      done?.();
    }
    once(event: string, callback: () => void) {
      this.once_.set(event, callback);
    }
    off(event: string) {
      this.once_.delete(event);
    }
  }
  return { Howl };
});

const state = () => useAudio.getState();

beforeAll(async () => {
  expect(await preloadAudio()).toBe(true);
});

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 11, 23, 0) });
});

afterEach(() => {
  state().stopAll();
  state().setTimer(null);
  vi.useRealTimers();
});

describe("audio store", () => {
  it("has a file in public/audio for every sound", () => {
    for (const { id } of SOUNDS) {
      expect(existsSync(fileURLToPath(new URL(`../../public/audio/${id}.wav`, import.meta.url))), id).toBe(true);
    }
  });

  it("toggles sounds on and off and does not list one twice", () => {
    state().play("rain");
    state().play("rain");
    state().toggle("ocean");
    expect(state().playing).toEqual(["rain", "ocean"]);
    state().toggle("rain");
    expect(state().playing).toEqual(["ocean"]);
  });

  it("counts down from the first sound and stops everything at the end", () => {
    state().setTimer(15);
    expect(state().endsAt).toBeNull(); // nothing is playing yet
    state().play("rain");
    expect(state().endsAt).toBe(Date.now() + 15 * 60_000);

    vi.advanceTimersByTime(15 * 60_000 - 20_000);
    expect(state()).toMatchObject({ playing: ["rain"], ending: false });
    vi.advanceTimersByTime(10_000);
    expect(state().ending).toBe(true); // fading out
    vi.advanceTimersByTime(11_000);
    expect(state()).toMatchObject({ playing: [], endsAt: null, ending: false });
  });

  it("does not restart the countdown when a second sound joins", () => {
    state().setTimer(30);
    state().play("rain");
    const end = state().endsAt;
    vi.advanceTimersByTime(60_000);
    state().play("forest");
    expect(state().endsAt).toBe(end);
  });

  it("clears the countdown when the last sound is stopped or the timer is removed", () => {
    state().setTimer(30);
    state().play("rain");
    state().stop("rain");
    expect(state().endsAt).toBeNull();

    state().play("rain");
    state().setTimer(null);
    expect(state().endsAt).toBeNull();
    vi.advanceTimersByTime(60 * 60_000);
    expect(state().playing).toEqual(["rain"]);
  });

  it("restarts the countdown if a sound is added during the final fade", () => {
    state().setTimer(15);
    state().play("rain");
    vi.advanceTimersByTime(15 * 60_000 - 5000);
    expect(state().ending).toBe(true);
    state().play("piano");
    expect(state()).toMatchObject({ ending: false, endsAt: Date.now() + 15 * 60_000 });
  });
});
