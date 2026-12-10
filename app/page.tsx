"use client";

import Link from "next/link";
import { BreathingOrb } from "@/components/animations/BreathingOrb";
import { NightSky } from "@/components/animations/NightSky";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export default function Home() {
  const t = useT();

  // The landing page is a night scene even in daytime.
  return (
    <div className="dark flex flex-1 flex-col items-center justify-center gap-10 text-center [@media(max-height:700px)]:gap-5">
      <NightSky />
      <BreathingOrb size={216} />
      <h1 className="max-w-md text-3xl leading-snug text-balance sm:text-4xl sm:leading-snug">
        {t(
          "You've done enough today. Let's slow down together.",
          "আজ অনেক করেছেন। আসুন, একসাথে একটু ধীর হই।",
        )}
      </h1>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Button asChild className="h-12 rounded-full text-base font-semibold">
          <Link href="/sleep">{t("Help me sleep", "ঘুমাতে সাহায্য করুন")}</Link>
        </Button>
        <Button asChild variant="secondary" className="h-12 rounded-full text-base font-semibold">
          <Link href="/onboarding">{t("Plan a better day", "একটি ভালো দিনের পরিকল্পনা করুন")}</Link>
        </Button>
      </div>
    </div>
  );
}
