"use client";
/** STUB. value: 0 (new moon) to 7 (full moon). */
export type MoonPhaseProps = { value: number; size?: number; label?: string };
export function MoonPhase({ value, size = 64, label }: MoonPhaseProps) {
  return <div role="img" aria-label={label ?? `Moon progress ${value} of 7`} className="rounded-full bg-moon" style={{ width: size, height: size, opacity: 0.2 + (value / 7) * 0.8 }} />;
}
