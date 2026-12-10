"use client";

import { useEffect, useState } from "react";
import { useLanguage, useT } from "@/lib/i18n";
import { TIMER_OPTIONS, useAudio } from "./store";

/** Whole minutes left on the sleep timer, or null when it is not counting. */
export function useMinutesLeft(): number | null {
  const endsAt = useAudio((s) => s.endsAt);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, [endsAt]);
  const timerMinutes = useAudio((s) => s.timerMinutes);
  if (!endsAt) return null;
  return Math.max(1, Math.min(timerMinutes ?? Infinity, Math.ceil((endsAt - now) / 60_000)));
}

export function SleepTimer() {
  const t = useT();
  const language = useLanguage((s) => s.language);
  const selected = useAudio((s) => s.timerMinutes);
  const setTimer = useAudio((s) => s.setTimer);
  const left = useMinutesLeft();
  const num = (n: number) => n.toLocaleString(language === "bn" ? "bn-BD" : "en-US");

  const options = [
    ...TIMER_OPTIONS.map((m) => ({ value: m as number | null, label: t(`${m} min`, `${num(m)} মিনিট`) })),
    { value: null, label: t("No timer", "টাইমার ছাড়া") },
  ];

  return (
    <fieldset>
      <legend className="mb-2 text-sm text-muted-foreground">
        {t("Sound stops after", "শব্দ বন্ধ হবে")}
        {left !== null && ` · ${t(`about ${left} min left`, `আর প্রায় ${num(left)} মিনিট`)}`}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.label}
            type="button"
            aria-pressed={selected === o.value}
            onClick={() => setTimer(o.value)}
            className={`min-h-12 flex-1 whitespace-nowrap rounded-full px-3 text-sm font-semibold ring-1 ${
              selected === o.value ? "bg-primary text-primary-foreground ring-primary" : "bg-card text-card-foreground ring-border"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
