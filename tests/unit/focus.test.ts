import { beforeEach, describe, expect, it } from "vitest";
import { useFocusTimer } from "@/components/features/balance/focus-store";
import { BREAK_MINUTES, finishSession, FOCUS_START, focusPrefs, type FocusState } from "@/lib/focus";

const running: FocusState = { ...FOCUS_START, endsAt: 1000 };

describe("finishSession", () => {
  it("does nothing when idle, paused or not yet over", () => {
    expect(finishSession(FOCUS_START, 5000)).toBeNull();
    expect(finishSession({ ...FOCUS_START, leftMs: 100 }, 5000)).toBeNull();
    expect(finishSession(running, 999)).toBeNull();
  });

  it("turns a finished focus session into a waiting break", () => {
    expect(finishSession(running, 1000)).toEqual({
      ...FOCUS_START,
      mode: "break",
      rounds: 1,
      timeUp: "focus",
    });
  });

  it("turns a finished break back into focus without counting a round", () => {
    const next = finishSession({ ...running, mode: "break", rounds: 2, focusMinutes: 45 }, 99_000);
    expect(next).toMatchObject({ mode: "focus", rounds: 2, focusMinutes: 45, timeUp: "break", endsAt: null });
  });

  it("finishes a session only once", () => {
    expect(finishSession(finishSession(running, 2000)!, 3000)).toBeNull();
  });
});

describe("focus preferences", () => {
  it("are both off unless explicitly turned on", () => {
    for (const raw of [null, "", "null", "oops", "{}", '{"chime":"true","notify":1}']) {
      expect(focusPrefs(raw), String(raw)).toEqual({ chime: false, notify: false });
    }
    expect(focusPrefs('{"chime":true}')).toEqual({ chime: true, notify: false });
    expect(focusPrefs('{"chime":true,"notify":true}')).toEqual({ chime: true, notify: true });
  });
});

describe("focus store", () => {
  beforeEach(() => useFocusTimer.setState(FOCUS_START, true));

  it("starts idle with a 25 minute focus session and a 5 minute break", () => {
    expect(useFocusTimer.getState()).toEqual(FOCUS_START);
    expect(FOCUS_START).toMatchObject({ focusMinutes: 25, endsAt: null, timeUp: null });
    expect(BREAK_MINUTES).toBe(5);
  });

  it("runs a full focus then break cycle", () => {
    useFocusTimer.setState({ endsAt: 10 });
    useFocusTimer.setState(finishSession(useFocusTimer.getState(), 10)!);
    expect(useFocusTimer.getState()).toMatchObject({ mode: "break", timeUp: "focus" });
    useFocusTimer.setState({ endsAt: 20, timeUp: null });
    useFocusTimer.setState(finishSession(useFocusTimer.getState(), 20)!);
    expect(useFocusTimer.getState()).toMatchObject({ mode: "focus", timeUp: "break", rounds: 1 });
  });
});
