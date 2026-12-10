"use client";

import { useT } from "@/lib/i18n";
import styles from "./MoonPhase.module.css";

/** value: 0 (new moon) to 7 (full moon). */
export type MoonPhaseProps = { value: number; size?: number; label?: string };

const R = 46;
const TOP = 50 - R;
const BOTTOM = 50 + R;

/** Lit part of a waxing moon: the right limb, closed by the elliptical shadow line. */
function litPath(fraction: number) {
  const rx = Math.abs(1 - 2 * fraction) * R;
  const sweep = fraction > 0.5 ? 1 : 0;
  return `M50 ${TOP} A${R} ${R} 0 0 1 50 ${BOTTOM} A${rx} ${R} 0 0 ${sweep} 50 ${TOP}Z`;
}

export function MoonPhase({ value, size = 64, label }: MoonPhaseProps) {
  const t = useT();
  const days = Number.isFinite(value) ? Math.min(7, Math.max(0, value)) : 0;
  const bnDays = days.toLocaleString("bn-BD");

  return (
    <svg
      role="img"
      aria-label={label ?? t(`Moon progress ${days} of 7`, `চাঁদের অগ্রগতি: ৭ এর মধ্যে ${bnDays}`)}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className="shrink-0"
    >
      <circle cx="50" cy="50" r={R} fill="#1e2a5a" />
      {days > 0 && (
        <path key={days} d={litPath(days / 7)} fill="#f5d7a1" className={styles.lit} />
      )}
      <g fill="#8a7650" opacity="0.18">
        <circle cx="62" cy="37" r="9" />
        <circle cx="42" cy="66" r="6" />
        <circle cx="67" cy="68" r="4" />
      </g>
      {/* Outline drawn last so the lit limb does not cover it. */}
      <circle cx="50" cy="50" r={R} fill="none" stroke="#a8a3d9" strokeWidth="2" />
    </svg>
  );
}
