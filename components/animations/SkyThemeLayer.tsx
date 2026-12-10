"use client";

import dynamic from "next/dynamic";
import type { SkyThemeId } from "./skyTheme";
import styles from "./SkyThemes.module.css";

// The canvas code only downloads for people who chose the rainy window.
const RainOnWindow = dynamic(() => import("./RainOnWindow").then((mod) => mod.RainOnWindow), { ssr: false });

// Integer-only positions (percent), so markup is stable.
const FIREFLIES = Array.from({ length: 9 }, (_, i) => ({
  left: (i * 41 + 7) % 94,
  bottom: 6 + ((i * 23) % 26),
  delay: -((i * 1.7) % 8),
}));

const ROOTS = [12, 24, 40, 70, 88, 140, 160, 268, 290, 312, 330, 372, 390];

/** Overlay for the chosen night-sky theme. Purely decorative; NightSky pauses its animations. */
export function SkyThemeLayer({ theme }: { theme: SkyThemeId }) {
  if (theme === "rain") {
    return (
      <div className={`${styles.layer} ${styles.glass}`}>
        <RainOnWindow />
      </div>
    );
  }

  if (theme === "aurora") {
    return (
      <div className={styles.layer}>
        <div className={`${styles.ribbon} ${styles.ribbonA}`} />
        <div className={`${styles.ribbon} ${styles.ribbonB}`} />
        <div className={`${styles.ribbon} ${styles.ribbonC}`} />
      </div>
    );
  }

  if (theme === "sundarbans") {
    return (
      <div className={styles.layer}>
        <svg className={styles.shore} viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice">
          <rect x="0" y="96" width="400" height="24" fill="#0d1534" />
          <g className={styles.shimmer} fill="#f5d7a1">
            <rect x="48" y="101" width="30" height="1.2" rx="0.6" opacity="0.35" />
            <rect x="54" y="105" width="20" height="1.2" rx="0.6" opacity="0.3" />
            <rect x="58" y="109" width="12" height="1" rx="0.5" opacity="0.25" />
            <rect x="61" y="113" width="7" height="1" rx="0.5" opacity="0.2" />
          </g>
          <path
            fill="#141c42"
            d="M0 90 Q20 80 40 86 T80 84 T120 87 T160 83 T200 86 T240 82 T280 86 T320 83 T360 86 T400 84 V97 H0 Z"
          />
          <g fill="#070c1f">
            <path d="M0 97 V80 Q8 66 18 74 Q26 60 38 70 Q46 64 52 76 L56 76 L56 54 L58 54 L58 76 Q66 68 76 78 Q86 70 94 80 L130 86 Q140 74 152 82 Q160 72 172 80 Q182 76 186 86 L250 90 Q262 76 276 84 Q284 66 298 74 Q306 62 318 72 Q330 64 336 78 L340 78 L340 50 L342 50 L342 78 Q354 70 364 80 Q376 70 388 78 Q396 74 400 80 V97 Z" />
            <ellipse cx="57" cy="52" rx="9" ry="4" />
            <ellipse cx="341" cy="48" rx="10" ry="4" />
          </g>
          <g fill="none" stroke="#070c1f" strokeWidth="1.2">
            {ROOTS.map((x) => (
              <path key={x} d={`M${x - 4} 98 Q${x - 3} 92 ${x} 90 Q${x + 3} 92 ${x + 4} 98`} />
            ))}
          </g>
        </svg>
        {FIREFLIES.map((f, i) => (
          <span
            key={i}
            className={styles.firefly}
            style={{ left: `${f.left}%`, bottom: `${f.bottom}%`, animationDelay: `${f.delay}s, ${f.delay * 0.7}s` }}
          />
        ))}
      </div>
    );
  }

  return null;
}
