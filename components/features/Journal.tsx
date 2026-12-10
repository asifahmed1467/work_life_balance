"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n";
import { EveningCheckIn } from "./EveningCheckIn";
import { MorningCheckIn } from "./MorningCheckIn";
import { Choice, useMounted } from "./shared";
import { Streak } from "./Streak";
import { WeekHeatmap } from "./WeekHeatmap";

export function Journal() {
  const t = useT();
  const mounted = useMounted();
  const [picked, setPicked] = useState<"morning" | "evening">();
  if (!mounted) return null;

  const hour = new Date().getHours();
  const tab = picked ?? (hour >= 4 && hour < 16 ? "morning" : "evening");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-center text-3xl">{t("Journal", "ডায়েরি")}</h1>
      <div className="grid grid-cols-2 gap-3">
        <Choice selected={tab === "morning"} onClick={() => setPicked("morning")}>
          ☀️ {t("Morning", "সকাল")}
        </Choice>
        <Choice selected={tab === "evening"} onClick={() => setPicked("evening")}>
          🌙 {t("Evening", "সন্ধ্যা")}
        </Choice>
      </div>
      {tab === "morning" ? <MorningCheckIn /> : <EveningCheckIn />}
      <Streak />
      <WeekHeatmap />
    </div>
  );
}
