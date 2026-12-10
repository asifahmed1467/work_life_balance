"use client";
/** STUB. Durations are in seconds. onCycle fires after each full breath with the count so far. */
export type BreathingOrbProps = {
  inhale?: number;
  hold?: number;
  exhale?: number;
  size?: number;
  running?: boolean;
  onCycle?: (count: number) => void;
};
export function BreathingOrb({ size = 220 }: BreathingOrbProps) {
  return <div className="mx-auto rounded-full bg-lavender/60" style={{ width: size, height: size }} />;
}
