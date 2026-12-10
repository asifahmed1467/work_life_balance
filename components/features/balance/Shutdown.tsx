"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { updateDayLog, type DayLog } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { Choice } from "../shared";

const STEPS = [
  ["Look over what you did today", "আজ কী করলেন একবার দেখে নিন"],
  ["Note the first task for tomorrow", "কালকের প্রথম কাজটা টুকে রাখুন"],
  ["Close the laptop and work apps", "ল্যাপটপ আর কাজের অ্যাপ বন্ধ করুন"],
] as const;

export function Shutdown({ today, log }: { today: string; log: DayLog | null }) {
  const t = useT();
  const [checked, setChecked] = useState<number[]>([]);
  const [failed, setFailed] = useState(false);
  const done = log?.shutdownDone ?? false;

  const save = (shutdownDone: boolean) =>
    updateDayLog(today, { shutdownDone }).then(
      () => setFailed(false),
      () => setFailed(true),
    );

  const toggle = (step: number) => {
    const next = checked.includes(step) ? checked.filter((s) => s !== step) : [...checked, step];
    setChecked(next);
    if (next.length === STEPS.length) save(true);
  };

  return (
    <section aria-labelledby="shutdown-title" className="flex flex-col gap-3 rounded-3xl bg-card p-5 ring-1 ring-border">
      <h2 id="shutdown-title" className="text-center text-xl">{t("Work shutdown ritual", "কাজ শেষের রুটিন")}</h2>

      {done ? (
        <div className="flex flex-col items-center gap-3 text-center duration-1000 motion-safe:animate-in motion-safe:fade-in">
          <span aria-hidden className="text-5xl">🌇</span>
          <p role="status" className="font-semibold">
            {t("Day complete. The rest can wait for tomorrow.", "আজকের কাজ শেষ। বাকিটা কালকের জন্য থাক।")}
          </p>
          <Button
            variant="ghost"
            className="min-h-12 w-full"
            onClick={() => {
              setChecked([]);
              save(false);
            }}
          >
            {t("Undo", "ফিরিয়ে নিন")}
          </Button>
        </div>
      ) : (
        STEPS.map(([en, bn], i) => (
          <Choice key={en} selected={checked.includes(i)} onClick={() => toggle(i)} className="text-left">
            <span aria-hidden>{checked.includes(i) ? "✓ " : "○ "}</span>
            {t(en, bn)}
          </Choice>
        ))
      )}
      {failed && <p role="alert">{t("We couldn't save that on this device.", "এই ডিভাইসে সেভ করা গেল না।")}</p>}
    </section>
  );
}
