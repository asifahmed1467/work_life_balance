"use client";

import { useMemo, useSyncExternalStore } from "react";

/**
 * Night-sky themes (plan.md 5.10), unlocked by the wind-down streak.
 * Unlocks are kept in localStorage, so a broken streak never takes a sky away.
 * Every key starts with "unwind-sky". If the keys are removed, the default sky returns.
 */
export type SkyThemeId = "default" | "rain" | "aurora" | "sundarbans";

export const SKY_THEMES: readonly { id: SkyThemeId; nights: number }[] = [
  { id: "default", nights: 0 },
  { id: "rain", nights: 3 },
  { id: "aurora", nights: 7 },
  { id: "sundarbans", nights: 14 },
];

export const SKY_KEY_PREFIX = "unwind-sky";
export const SKY_THEME_KEY = "unwind-sky-theme";
export const SKY_UNLOCKED_KEY = "unwind-sky-unlocked";

const IDS = new Set<string>(SKY_THEMES.map((theme) => theme.id));
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Other tabs; key is null when the whole store is cleared.
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(SKY_KEY_PREFIX)) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Private mode or full storage: the choice simply lasts until reload.
  }
  emit();
}

function parseUnlocked(raw: string | null): Set<SkyThemeId> {
  const unlocked = new Set<SkyThemeId>(["default"]);
  if (!raw) return unlocked;
  try {
    const list: unknown = JSON.parse(raw);
    if (Array.isArray(list)) {
      for (const id of list) if (typeof id === "string" && IDS.has(id)) unlocked.add(id as SkyThemeId);
    }
  } catch {
    // Damaged value: only the default sky.
  }
  return unlocked;
}

function useKey(key: string) {
  return useSyncExternalStore(subscribe, () => read(key), () => null);
}

export function useUnlockedSkies() {
  const raw = useKey(SKY_UNLOCKED_KEY);
  return useMemo(() => parseUnlocked(raw), [raw]);
}

/** The chosen theme, or "default" when nothing valid (and unlocked) is stored. */
export function useSkyTheme(): SkyThemeId {
  const chosen = useKey(SKY_THEME_KEY);
  const unlocked = useUnlockedSkies();
  return chosen && IDS.has(chosen) && unlocked.has(chosen as SkyThemeId) ? (chosen as SkyThemeId) : "default";
}

export function setSkyTheme(id: SkyThemeId) {
  if (id === "default") write(SKY_THEME_KEY, null);
  else write(SKY_THEME_KEY, id);
}

/** Adds every theme the streak has reached. Never removes one. */
export function unlockSkies(nights: number) {
  const unlocked = parseUnlocked(read(SKY_UNLOCKED_KEY));
  let changed = false;
  for (const theme of SKY_THEMES) {
    if (theme.id !== "default" && nights >= theme.nights && !unlocked.has(theme.id)) {
      unlocked.add(theme.id);
      changed = true;
    }
  }
  if (!changed) return;
  const list = SKY_THEMES.filter((theme) => theme.id !== "default" && unlocked.has(theme.id)).map((t) => t.id);
  write(SKY_UNLOCKED_KEY, JSON.stringify(list));
}

/** For "delete my data": removes every unwind-sky key and returns to the default sky. */
export function clearSkyThemes() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith(SKY_KEY_PREFIX)) localStorage.removeItem(key);
    }
  } catch {
    // Nothing stored, nothing to clear.
  }
  emit();
}
