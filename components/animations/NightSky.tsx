"use client";

import dynamic from "next/dynamic";
import { usePageHidden, useReducedMotion } from "./hooks";
import styles from "./NightSky.module.css";
import { SkyThemeLayer } from "./SkyThemeLayer";
import { useSkyTheme } from "./skyTheme";

/** Fixed, decorative, full-viewport background (sits behind page content). */
export type NightSkyProps = { className?: string };

// tsParticles only downloads after the page is on screen.
const StarField = dynamic(() => import("./StarField"), { ssr: false });

// Integer-only maths, so server and client render identical markup.
const STARS = Array.from({ length: 36 }, (_, i) => ({
  x: (i * i * 37 + i * 11 + 5) % 101,
  y: (i * i * 17 + i * 29 + 3) % 97,
  r: i % 7 === 0 ? 1.4 : 0.8,
  o: 3 + (i % 5),
}));

export function NightSky({ className }: NightSkyProps) {
  const reduced = useReducedMotion();
  const hidden = usePageHidden();
  // Chosen in ThemePicker; updates live in this tab and others.
  const theme = useSkyTheme();

  return (
    <div
      aria-hidden
      data-paused={hidden}
      data-theme={theme}
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${styles.sky} ${className ?? ""}`}
    >
      <svg className="absolute inset-0 size-full" fill="#f1effa">
        {STARS.map((s, i) => (
          <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} opacity={s.o / 10} />
        ))}
      </svg>
      {!reduced && <StarField />}

      <div className={styles.moon}>
        <div className={styles.halo} />
        <div className={styles.disc} />
      </div>

      <div className={`${styles.cloud} ${styles.cloudFar}`} />
      <div className={`${styles.cloud} ${styles.cloudNear}`} />
      <div className={`${styles.cloud} ${styles.cloudLow}`} />

      <SkyThemeLayer theme={theme} />

      {!reduced && theme !== "rain" && theme !== "sundarbans" && (
        <>
          <span className={styles.shooting} />
          <span className={`${styles.shooting} ${styles.shootingLate}`} />
        </>
      )}
    </div>
  );
}
