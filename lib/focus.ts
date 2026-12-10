/** Pure logic for the focus timer. */

export const BREAK_MINUTES = 5;
export const FOCUS_KEY = "unwind-focus"; // JSON { chime, notify }

export type FocusMode = "focus" | "break";

export type FocusState = {
  mode: FocusMode;
  focusMinutes: number;
  endsAt: number | null; // set while running
  leftMs: number | null; // set while paused
  rounds: number;
  timeUp: FocusMode | null; // the session that just ended, until the next one starts or a reset
};

export const FOCUS_START: FocusState = {
  mode: "focus",
  focusMinutes: 25,
  endsAt: null,
  leftMs: null,
  rounds: 0,
  timeUp: null,
};

/** The state after a running session reaches its end, or null if there is nothing to finish. */
export function finishSession(state: FocusState, now: number): FocusState | null {
  if (state.endsAt === null || now < state.endsAt) return null;
  return {
    ...state,
    mode: state.mode === "focus" ? "break" : "focus",
    rounds: state.mode === "focus" ? state.rounds + 1 : state.rounds,
    endsAt: null,
    leftMs: null,
    timeUp: state.mode,
  };
}

/** Both are off unless the user turned them on. */
export function focusPrefs(raw: string | null): { chime: boolean; notify: boolean } {
  try {
    const saved = JSON.parse(raw ?? "null") as { chime?: unknown; notify?: unknown } | null;
    return { chime: saved?.chime === true, notify: saved?.notify === true };
  } catch {
    return { chime: false, notify: false };
  }
}
