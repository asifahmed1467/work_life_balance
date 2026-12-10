"use client";
/** STUB. Gradient that moves from sunset to night as bedtime ("HH:MM") approaches. */
export type DayNightBackgroundProps = { bedtime?: string; className?: string; children?: React.ReactNode };
export function DayNightBackground({ className, children }: DayNightBackgroundProps) {
  return <div className={className}>{children}</div>;
}
