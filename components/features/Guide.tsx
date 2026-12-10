"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { HelpCard } from "./HelpCard";
import { GuideLabel, TipCard, useTips } from "./MiraTip";

export function Guide() {
  const t = useT();
  const tips = useTips();
  const [index, setIndex] = useState(0);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col items-center gap-3 text-center">
        <span aria-hidden className="text-5xl">🌙</span>
        <h1 className="text-3xl">{t("Dr. Mira", "ডা. মীরা")}</h1>
        <GuideLabel />
      </header>

      <div aria-live="polite">
        {tips ? (
          <TipCard tip={tips[index % tips.length]} />
        ) : (
          <p className="text-center text-muted-foreground">{t("One moment…", "একটু অপেক্ষা করুন…")}</p>
        )}
      </div>

      {tips && tips.length > 1 && (
        <Button variant="secondary" className="min-h-12 text-base" onClick={() => setIndex((i) => i + 1)}>
          {t("Another gentle tip", "আরেকটি পরামর্শ")}
        </Button>
      )}

      {/* Support lines open by themselves when the recent check-ins have felt low. */}
      <details className="mt-6" open={tips?.some((tip) => tip.id === "low-mood")}>
        <summary className="flex min-h-12 cursor-pointer items-center justify-center text-sm font-semibold text-muted-foreground underline underline-offset-4">
          {t("Need to talk to someone?", "কারও সাথে কথা বলা দরকার?")}
        </summary>
        <div className="mt-3">
          <HelpCard />
        </div>
      </details>

      <p className="text-center text-xs text-muted-foreground">
        {t(
          "General wellbeing ideas only. For health concerns, please see a qualified professional.",
          "এগুলো শুধু সাধারণ সুস্থতার পরামর্শ। স্বাস্থ্য নিয়ে দুশ্চিন্তা থাকলে যোগ্য বিশেষজ্ঞের কাছে যান।",
        )}{" "}
        <Link href="/disclaimer" className="inline-flex min-h-12 items-center underline">
          {t("Disclaimer", "দাবিত্যাগ")}
        </Link>
      </p>
    </div>
  );
}
