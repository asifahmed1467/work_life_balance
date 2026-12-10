"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { usePageHidden, usePausableTimeout, useReducedMotion } from "./hooks";
import styles from "./PaperBoat.module.css";

/** Mount it to release a note; it calls onDone once the boat has floated away. */
export type PaperBoatProps = { text: string; onDone?: () => void };

type Stage = "note" | "fold" | "sail" | "gone";

// Milliseconds spent in each stage. Reduced motion skips folding and only fades.
const FULL = { note: 1400, fold: 1800, sail: 5000, gone: null } as const;
const GENTLE = { note: 1500, fold: 0, sail: 2500, gone: null } as const;

export function PaperBoat({ text, onDone }: PaperBoatProps) {
  const t = useT();
  const reduced = useReducedMotion();
  const hidden = usePageHidden();
  const [stage, setStage] = useState<Stage>("note");
  const done = useRef(false);

  const advance = () => {
    if (stage === "note") setStage(reduced ? "sail" : "fold");
    else if (stage === "fold") setStage("sail");
    else if (stage === "sail") setStage("gone");
  };
  usePausableTimeout(advance, (reduced ? GENTLE : FULL)[stage], hidden, stage);

  useEffect(() => {
    if (stage !== "gone" || done.current) return;
    done.current = true;
    onDone?.();
  }, [stage, onDone]);

  // With reduced motion the note and the boat sit still together, then fade out.
  const showNote = stage === "note" || stage === "fold" || (reduced && stage === "sail");
  const unseen = stage === "gone" || (stage === "note" && !reduced);

  return (
    <div
      data-paused={hidden}
      data-stage={stage}
      className={`relative h-64 w-full overflow-hidden rounded-3xl ${styles.scene}`}
    >
      <p role="status" className="sr-only">
        {stage === "gone"
          ? t("Your note has floated away.", "আপনার লেখাটি ভেসে চলে গেছে।")
          : t("Your note is floating away.", "আপনার লেখাটি ভেসে যাচ্ছে।")}
      </p>

      {showNote && (
        <div aria-hidden className="absolute inset-x-0 top-6 flex justify-center px-6">
          <div
            className={`${styles.note} ${stage === "fold" ? styles.folding : ""} ${
              stage === "sail" ? styles.dimmed : ""
            }`}
          >
            <p className="line-clamp-4 break-words">{text}</p>
          </div>
        </div>
      )}

      <div
        aria-hidden
        className={`${styles.voyage} ${reduced ? styles.still : ""} ${
          stage === "sail" ? (reduced ? styles.dimmed : styles.sailing) : ""
        } ${unseen ? styles.unseen : ""} ${
          stage === "fold" ? styles.appearing : ""
        }`}
      >
        <svg viewBox="0 0 120 70" className={`w-full ${reduced ? "" : styles.bob}`}>
          <path d="M60 4 L60 46 L26 46 Z" fill="#faf7f2" />
          <path d="M60 4 L94 46 L60 46 Z" fill="#e4ddcd" />
          <path d="M4 42 L116 42 L92 66 L28 66 Z" fill="#f3eee2" />
          <path d="M4 42 L60 52 L116 42 L92 66 L28 66 Z" fill="#d9d1bd" />
        </svg>
      </div>

      <svg aria-hidden viewBox="0 0 800 60" preserveAspectRatio="none" className={`${styles.wave} ${styles.waveBack}`}>
        <path d="M0 20 Q50 4 100 20 T200 20 T300 20 T400 20 T500 20 T600 20 T700 20 T800 20 V60 H0Z" fill="#3a4a8c" />
      </svg>
      <svg aria-hidden viewBox="0 0 800 60" preserveAspectRatio="none" className={`${styles.wave} ${styles.waveFront}`}>
        <path d="M0 24 Q50 38 100 24 T200 24 T300 24 T400 24 T500 24 T600 24 T700 24 T800 24 V60 H0Z" fill="#26346e" opacity="0.92" />
      </svg>
    </div>
  );
}
