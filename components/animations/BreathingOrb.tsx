"use client";

import { LazyMotion, m } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { useLatest, usePageHidden, useReducedMotion } from "./hooks";
import styles from "./BreathingOrb.module.css";

/** Durations are in seconds. onCycle fires after each full breath with the count so far. */
export type BreathingOrbProps = {
  inhale?: number;
  hold?: number;
  exhale?: number;
  size?: number;
  running?: boolean;
  onCycle?: (count: number) => void;
  /** Read each phase aloud to screen readers. Turn off where the orb is only decoration. */
  announce?: boolean;
  /** Optional rest after breathing out (box breathing). */
  holdAfter?: number;
};

type Phase = "rest" | "in" | "hold" | "out" | "holdOut";

const SMALL = 0.55;
const loadFeatures = () => import("./motionFeatures").then((mod) => mod.default);

export function BreathingOrb({
  inhale = 4,
  hold = 2,
  exhale = 6,
  size = 220,
  running = true,
  onCycle,
  holdAfter = 0,
  announce = true,
}: BreathingOrbProps) {
  const t = useT();
  const reduced = useReducedMotion();
  const hidden = usePageHidden();
  const active = running && !hidden;
  const [current, setPhase] = useState<Phase>("rest");
  const phase: Phase = active ? current : "rest";
  const count = useRef(0);
  const onCycleRef = useLatest(onCycle);

  // Depends only on primitives, so parent re-renders never restart or shift the rhythm.
  useEffect(() => {
    if (!active) return;
    const steps = (
      [
        ["in", inhale],
        ["hold", hold],
        ["out", exhale],
        ["holdOut", holdAfter],
      ] as const
    ).filter(([, seconds]) => seconds > 0);
    if (steps.length === 0) return;

    let index = 0;
    let timer = 0;
    // Each phase ends at an absolute time, so late timers do not accumulate.
    let end = Date.now();
    const run = () => {
      const [name, seconds] = steps[index];
      setPhase(name);
      end += seconds * 1000;
      timer = window.setTimeout(() => {
        index = (index + 1) % steps.length;
        if (index === 0) onCycleRef.current?.(++count.current);
        run();
      }, Math.max(0, end - Date.now()));
    };
    run();
    return () => {
      window.clearTimeout(timer);
      setPhase("rest");
    };
  }, [active, inhale, hold, exhale, holdAfter, onCycleRef]);

  const expanded = phase === "in" || phase === "hold";
  const duration =
    phase === "in" ? inhale : phase === "hold" ? hold : phase === "out" ? exhale : phase === "holdOut" ? holdAfter : 1;
  const scale = reduced ? 0.85 : expanded ? 1 : SMALL;
  const transition = {
    duration,
    ease: "easeInOut" as const,
    ...(reduced && { scale: { duration: 0 } }),
  };

  const label = {
    rest: t("Ready", "প্রস্তুত"),
    in: t("Breathe in", "শ্বাস নিন"),
    hold: t("Hold", "ধরে রাখুন"),
    out: t("Breathe out", "শ্বাস ছাড়ুন"),
    holdOut: t("Hold", "ধরে রাখুন"),
  }[phase];

  // A parent may lower the height cap with the --orb-cap CSS variable (the landing page does while sound plays).
  return (
    <LazyMotion features={loadFeatures}>
      <div
        className="relative mx-auto aspect-square shrink-0"
        style={{ width: `min(${size}px, 80vw, var(--orb-cap, 30svh))` }}
      >
        <div aria-hidden className="absolute inset-0 rounded-full border border-lavender/40" />
        <m.div
          aria-hidden
          className={styles.glow}
          initial={{ scale: SMALL, opacity: 0.5 }}
          animate={{ scale, opacity: expanded ? 0.95 : 0.5 }}
          transition={transition}
        />
        <m.div
          aria-hidden
          className={styles.core}
          initial={{ scale: SMALL, opacity: 1 }}
          animate={{ scale, opacity: reduced && !expanded ? 0.8 : 1 }}
          transition={transition}
        />
        <p
          aria-live={announce ? "polite" : "off"}
          className="absolute inset-0 flex items-center justify-center px-2 text-center text-base font-semibold text-night-deep"
        >
          <span key={label} className={`${styles.label} block max-w-[55%]`}>
            {label}
          </span>
        </p>
      </div>
    </LazyMotion>
  );
}
