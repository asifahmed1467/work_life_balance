"use client";

import { SleepTimer } from "@/components/audio/SleepTimer";
import { SoundMixer } from "@/components/audio/SoundMixer";
import { useT } from "@/lib/i18n";

export function Sounds() {
  const t = useT();
  return (
    <div className="flex flex-col gap-5">
      <header className="text-center">
        <h1 className="text-3xl">{t("Sleep sounds", "ঘুমের শব্দ")}</h1>
        <p className="mt-2 text-muted-foreground">
          {t("Tap to play. Mix as you like.", "বাজাতে ট্যাপ করুন। ইচ্ছেমতো মেশান।")}
        </p>
      </header>
      <SoundMixer />
      <SleepTimer />
    </div>
  );
}
