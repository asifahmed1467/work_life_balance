"use client";
/** STUB. Fixed, decorative, full-viewport background (sits behind page content). */
export type NightSkyProps = { className?: string };
export function NightSky({ className }: NightSkyProps) {
  return <div aria-hidden className={`pointer-events-none fixed inset-0 -z-10 bg-night-deep ${className ?? ""}`} />;
}
