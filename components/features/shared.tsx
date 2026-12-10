"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useLanguage } from "@/lib/i18n";

const never = () => () => {};

/** False on the server and during hydration, so clock-dependent UI cannot mismatch. */
export function useMounted(): boolean {
  return useSyncExternalStore(never, () => true, () => false);
}

/** Formats numbers with Bangla digits when Bangla is selected. */
export function useNumber() {
  const language = useLanguage((s) => s.language);
  return useCallback(
    (n: number) => n.toLocaleString(language === "bn" ? "bn-BD" : "en-US"),
    [language],
  );
}

/** Takes focus when it appears, so screen readers announce each new step. Key it by step. */
export function StepHeading({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <h1 ref={ref} tabIndex={-1} className="text-center text-2xl outline-none">
      {children}
    </h1>
  );
}

export function Choice({
  selected,
  className = "",
  ...props
}: React.ComponentProps<"button"> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`min-h-14 rounded-2xl px-4 py-3 text-base font-semibold ring-1 transition-colors ${
        selected ? "bg-primary text-primary-foreground ring-primary" : "bg-card text-card-foreground ring-border hover:ring-ring"
      } ${className}`}
      {...props}
    />
  );
}
