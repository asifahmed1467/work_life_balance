"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia?.(REDUCED);
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

const never = () => () => {};

/** Small screens, few cores or little memory: draw fewer particles at a lower frame rate. Client only. */
export function isLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return window.innerWidth < 640 || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
}

/** False on the server and during hydration, then the real preference. */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia?.(REDUCED).matches ?? false,
    () => false,
  );
}

export function usePageHidden() {
  return useSyncExternalStore(subscribeVisibility, () => document.hidden, () => false);
}

export function useIsClient() {
  return useSyncExternalStore(never, () => true, () => false);
}

/** Keeps the newest callback without restarting the effects that call it. */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

/** A timeout that keeps its remaining time while paused. A new `key` starts a new countdown. */
export function usePausableTimeout(
  callback: () => void,
  ms: number | null,
  paused: boolean,
  key: string,
) {
  const latest = useLatest(callback);
  const remaining = useRef(ms ?? 0);

  useEffect(() => {
    remaining.current = ms ?? 0;
  }, [key, ms]);

  useEffect(() => {
    if (ms === null || paused) return;
    const start = Date.now();
    const id = window.setTimeout(() => latest.current(), remaining.current);
    return () => {
      window.clearTimeout(id);
      remaining.current = Math.max(0, remaining.current - (Date.now() - start));
    };
  }, [key, ms, paused, latest]);
}
