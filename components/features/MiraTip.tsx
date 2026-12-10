"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { addDays, localDateKey } from "@/lib/dates";
import { db, getProfile } from "@/lib/db";
import { pickTips, type Tip } from "@/lib/guide";
import { useLanguage, useT } from "@/lib/i18n";

/** Tips chosen from the last two weeks of check-ins. Undefined while loading. */
export function useTips(): Tip[] | undefined {
  return useLiveQuery(async () => {
    const today = new Date();
    const since = localDateKey(addDays(today, -13));
    try {
      const [sleepLogs, moodLogs, profile] = await Promise.all([
        db.sleepLogs.where("date").aboveOrEqual(since).toArray(),
        db.moodLogs.where("date").aboveOrEqual(since).toArray(),
        getProfile(),
      ]);
      return pickTips({ sleepLogs, moodLogs, profile, today });
    } catch {
      // Storage can be blocked (some private modes); general tips still work.
      return pickTips({ sleepLogs: [], moodLogs: [], profile: null, today });
    }
  }, []);
}

/** Must be shown wherever Dr. Mira speaks. */
export function GuideLabel() {
  const t = useT();
  return (
    <p className="rounded-full bg-muted px-4 py-2 text-center text-xs font-semibold text-foreground">
      {t("Virtual wellness guide, not a licensed doctor", "ভার্চুয়াল সুস্থতা গাইড, লাইসেন্সপ্রাপ্ত ডাক্তার নন")}
    </p>
  );
}

export function TipCard({ tip }: { tip: Tip }) {
  const t = useT();
  const language = useLanguage((s) => s.language);
  const onGuide = usePathname() === "/guide";
  return (
    <article className="flex flex-col gap-2 rounded-3xl bg-card p-5 text-card-foreground ring-1 ring-border">
      <h2 className="text-xl">{tip.title[language]}</h2>
      <p className="leading-relaxed">{tip.body[language]}</p>
      {tip.id === "low-mood" && !onGuide && (
        <Link href="/guide" className="flex min-h-12 items-center font-semibold underline underline-offset-4">
          {t("Need to talk to someone?", "কারও সাথে কথা বলা দরকার?")}
        </Link>
      )}
    </article>
  );
}
