"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { Button } from "@/components/ui/button";
import { countdown } from "@/lib/balance";
import { useT } from "@/lib/i18n";
import { Choice, useNumber } from "../shared";

const FOCUS_OPTIONS = [15, 25, 45];
const BREAK_MINUTES = 5;
const BREAKS = [
  ["Rest your eyes: look about 20 feet away for 20 seconds.", "চোখ বিশ্রাম দিন: প্রায় ২০ ফুট দূরে ২০ সেকেন্ড তাকান।"],
  ["Stand up and stretch your neck and shoulders.", "উঠে দাঁড়ান, ঘাড় আর কাঁধ টানটান করুন।"],
  ["Take a short walk and have some water.", "একটু হেঁটে আসুন, পানি খান।"],
] as const;

type Timer = {
  mode: "focus" | "break";
  focusMinutes: number;
  endsAt: number | null; // set while running
  leftMs: number | null; // set while paused
  rounds: number;
};

// Lives outside the component, so the countdown survives moving to another page.
const useTimer = create<Timer>(() => ({ mode: "focus", focusMinutes: 25, endsAt: null, leftMs: null, rounds: 0 }));

export function FocusTimer() {
  const t = useT();
  const num = useNumber();
  const { mode, focusMinutes, endsAt, leftMs, rounds } = useTimer();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => {
      setNow(Date.now());
      if (Date.now() < endsAt) return;
      useTimer.setState((s) => ({
        mode: s.mode === "focus" ? "break" : "focus",
        rounds: s.mode === "focus" ? s.rounds + 1 : s.rounds,
        endsAt: null,
        leftMs: null,
      }));
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [endsAt]);

  const length = (mode === "focus" ? focusMinutes : BREAK_MINUTES) * 60_000;
  const left = endsAt !== null ? Math.max(0, Math.min(length, endsAt - now)) : (leftMs ?? length);
  const filled = 1 - left / length;
  const running = endsAt !== null;
  const suggestion = BREAKS[Math.max(0, rounds - 1) % BREAKS.length];

  const start = () => {
    const from = Date.now();
    setNow(from);
    useTimer.setState({ endsAt: from + left, leftMs: null });
  };

  return (
    <section aria-labelledby="focus-title" className="flex flex-col items-center gap-3 rounded-3xl bg-card p-5 ring-1 ring-border">
      <h2 id="focus-title" className="text-xl">{t("Focus timer", "ফোকাস টাইমার")}</h2>

      {/* A glass that fills as the time passes. */}
      <svg aria-hidden viewBox="0 0 100 120" width="96" height="115">
        <clipPath id="glass">
          <path d="M14 6 H86 L76 112 H24 Z" />
        </clipPath>
        <rect
          x="0"
          y="6"
          width="100"
          height="106"
          fill="var(--series-1)"
          opacity="0.7"
          clipPath="url(#glass)"
          style={{ transform: `translateY(${(1 - filled) * 106}px)`, transition: "transform 1s ease-in-out" }}
          className="motion-reduce:transition-none!"
        />
        <path d="M14 6 H86 L76 112 H24 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      </svg>

      <p className="font-heading text-4xl tabular-nums">{countdown(left)}</p>
      <p role="status" className="text-center">
        {mode === "break"
          ? t(`Break time. ${suggestion[0]}`, `বিরতি নিন। ${suggestion[1]}`)
          : running
            ? t("One thing at a time.", "একবারে একটাই কাজ।")
            : t("Pick a length and begin when you're ready.", "সময় বেছে নিন, প্রস্তুত হলে শুরু করুন।")}
      </p>

      {mode === "focus" && !running && leftMs === null && (
        <div className="flex w-full gap-2">
          {FOCUS_OPTIONS.map((minutes) => (
            <Choice
              key={minutes}
              selected={focusMinutes === minutes}
              onClick={() => useTimer.setState({ focusMinutes: minutes })}
              className="flex-1 px-2!"
            >
              {t(`${minutes} min`, `${num(minutes)} মিনিট`)}
            </Choice>
          ))}
        </div>
      )}

      <div className="flex w-full gap-3">
        {running ? (
          <Button className="min-h-14 flex-1 text-base" onClick={() => useTimer.setState({ leftMs: left, endsAt: null })}>
            {t("Pause", "থামান")}
          </Button>
        ) : (
          <Button className="min-h-14 flex-1 text-base" onClick={start}>
            {leftMs !== null
              ? t("Resume", "আবার চালু")
              : mode === "break"
                ? t("Start 5-minute break", "৫ মিনিটের বিরতি শুরু")
                : t("Start focusing", "ফোকাস শুরু")}
          </Button>
        )}
        {(running || leftMs !== null || mode === "break") && (
          <Button
            variant="ghost"
            className="min-h-14 px-6 text-base"
            onClick={() => useTimer.setState({ mode: "focus", endsAt: null, leftMs: null })}
          >
            {t("Reset", "রিসেট")}
          </Button>
        )}
      </div>
    </section>
  );
}
