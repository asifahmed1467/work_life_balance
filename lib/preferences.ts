/**
 * Small browser preferences kept in localStorage (reminder, focus timer, sky theme).
 * They are part of "my data": exported and deleted along with the database.
 */
import { useCallback, useSyncExternalStore } from "react";

export const PREF_PREFIXES = ["unwind-reminder", "unwind-focus", "unwind-sky"] as const;
/** Fired on window when a preference changes in this tab ("storage" only reaches other tabs). */
export const PREFS_EVENT = "unwind-preferences";

/** Null on the server, or where the browser blocks storage. */
function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function announce(type: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(type));
}

export function readPref(key: string): string | null {
  try {
    return storage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** Null removes the preference. A full or blocked store is ignored. */
export function writePref(key: string, value: string | null): void {
  try {
    if (value === null) storage()?.removeItem(key);
    else storage()?.setItem(key, value);
  } catch {
    // Nothing to do: the choice simply is not remembered.
  }
  announce(PREFS_EVENT);
}

function ownKeys(store: Storage): string[] {
  const keys = Array.from({ length: store.length }, (_, i) => store.key(i) ?? "");
  return keys.filter((key) => PREF_PREFIXES.some((prefix) => key.startsWith(prefix)));
}

export function allPrefs(): Record<string, string> {
  const store = storage();
  if (!store) return {};
  return Object.fromEntries(ownKeys(store).map((key) => [key, store.getItem(key) ?? ""]));
}

/** Removes every preference above. Language and day/night theme stay. */
export function clearPrefs(): void {
  const store = storage();
  if (store) for (const key of ownKeys(store)) store.removeItem(key);
  announce(PREFS_EVENT);
  // For live UI that only listens for other tabs (sky themes). A null key means "storage was cleared".
  if (typeof window !== "undefined" && typeof StorageEvent !== "undefined") {
    window.dispatchEvent(new StorageEvent("storage"));
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(PREFS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(PREFS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The stored value, kept up to date. Null on the server and when unset. */
export function usePref(key: string): string | null {
  const snapshot = useCallback(() => readPref(key), [key]);
  return useSyncExternalStore(subscribe, snapshot, () => null);
}
