"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { MoonPhase } from "@/components/animations/MoonPhase";
import { ThemePicker } from "@/components/animations/ThemePicker";
import { db } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { windDownStreak } from "@/lib/streak";
import { useNumber } from "./shared";

/** The moon fills over a week of wind-downs. A gap is never mentioned, only a fresh start. */
export function Streak() {
  const t = useT();
  const num = useNumber();
  const logs = useLiveQuery(() => db.sleepLogs.toArray());
  if (!logs) return null;

  const nights = windDownStreak(logs);

  return (
    <>
      <section aria-labelledby="streak-title" className="flex items-center gap-4 rounded-3xl bg-card p-4 text-card-foreground ring-1 ring-border">
        <MoonPhase value={Math.min(7, nights)} />
        <div>
          <h2 id="streak-title" className="text-lg">{t("Your wind-down moon", "আপনার ঘুমের প্রস্তুতির চাঁদ")}</h2>
          <p className="text-sm">
            {nights > 0
              ? t(
                  `${nights} ${nights === 1 ? "night" : "nights"} in a row with a wind-down.`,
                  `পরপর ${num(nights)} রাত ঘুমের প্রস্তুতি নিয়েছেন।`,
                )
              : t(
                  "A new moon is a fine place to begin, whenever you're ready.",
                  "অমাবস্যা থেকেও সুন্দর শুরু হয়। যখন ইচ্ছে হয়, তখনই।",
                )}
          </p>
        </div>
      </section>
      <ThemePicker nights={nights} />
    </>
  );
}
