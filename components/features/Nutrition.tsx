"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mealTimes } from "@/lib/balance";
import { localDateKey } from "@/lib/dates";
import { db, DEFAULT_PROFILE, getProfile, updateDayLog } from "@/lib/db";
import { useLanguage, useT } from "@/lib/i18n";
import { caffeineCutoff, displayTime } from "@/lib/sleep-math";
import { useMounted, useNumber } from "./shared";

const CARD = "flex flex-col gap-3 rounded-3xl bg-card p-5 ring-1 ring-border";

const HELPS = [
  ["A banana or a few nuts as a light evening snack", "হালকা সন্ধ্যার নাশতায় একটা কলা বা কয়েকটা বাদাম"],
  ["A cup of warm milk, if it agrees with you", "সহ্য হলে এক কাপ গরম দুধ"],
  ["Oats, dal and vegetables through the day", "সারাদিনে ওটস, ডাল আর সবজি"],
  ["A smaller plate of rice at night", "রাতে ভাত একটু কম"],
] as const;

const HURTS = [
  ["Cha or coffee late in the day (milk cha too)", "দিনের শেষ দিকে চা বা কফি (দুধ চা-ও)"],
  ["A heavy dinner right before bed", "ঘুমের ঠিক আগে ভারী রাতের খাবার"],
  ["Sweets and soft drinks at night", "রাতে মিষ্টি আর কোল্ড ড্রিংক"],
  ["Late-night fuchka or very spicy food", "গভীর রাতে ফুচকা বা খুব ঝাল খাবার"],
] as const;

export function Nutrition() {
  const t = useT();
  const num = useNumber();
  const language = useLanguage((s) => s.language);
  const mounted = useMounted();
  const today = localDateKey();
  const profile = useLiveQuery(getProfile);
  const water = useLiveQuery(async () => (await db.dayLogs.get(today))?.water ?? 0, [today]);
  const [edited, setEdited] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const bedtime = edited ?? profile?.targetBedtime ?? "23:00";
  const wake = profile?.wakeTime ?? DEFAULT_PROFILE.wakeTime;
  const cutoff = caffeineCutoff(bedtime);
  const meals = mealTimes(wake, bedtime);
  const time = (value: string) => displayTime(value, language);
  const evening = mounted && new Date().getHours() >= 18;
  const glasses = water ?? 0;

  const setWater = (next: number) => {
    updateDayLog(today, { water: Math.max(0, next) }).then(
      () => setFailed(false),
      () => setFailed(true),
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-center text-3xl">{t("Eat for sleep", "ঘুমের জন্য খাওয়া")}</h1>

      <section aria-labelledby="caffeine-title" className={CARD}>
        <h2 id="caffeine-title" className="text-xl">{t("Last cha or coffee", "শেষ চা বা কফি")}</h2>
        <Label htmlFor="bedtime" className="text-base">{t("I plan to sleep at", "আমি ঘুমাতে চাই")}</Label>
        <Input
          id="bedtime"
          type="time"
          value={bedtime}
          onChange={(e) => setEdited(e.target.value)}
          className="max-w-48 text-xl md:text-xl"
        />
        <p role="status" className="text-lg font-semibold">
          {cutoff
            ? t(`Have your last cup before ${time(cutoff)}.`, `শেষ কাপটা খান ${time(cutoff)}-এর আগে।`)
            : t("Pick a bedtime to see your cut-off.", "সময় দেখতে ঘুমের সময় দিন।")}
        </p>
        <p className="text-sm text-muted-foreground">
          {t(
            "This leaves about 8 hours. Caffeine wears off slowly, and people differ.",
            "এতে প্রায় ৮ ঘণ্টা সময় থাকে। ক্যাফেইন ধীরে কাটে, আর একেকজনের শরীর একেক রকম।",
          )}
        </p>
      </section>

      {meals && (
        <section aria-labelledby="meals-title" className={CARD}>
          <h2 id="meals-title" className="text-xl">{t("A gentle meal rhythm", "খাবারের সহজ ছন্দ")}</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt className="font-semibold">{t("Breakfast", "সকালের নাশতা")}</dt>
            <dd>{t(`around ${time(meals.breakfast)}`, `${time(meals.breakfast)}-এর দিকে`)}</dd>
            <dt className="font-semibold">{t("Lunch", "দুপুরের খাবার")}</dt>
            <dd>{t(`around ${time(meals.lunch)}`, `${time(meals.lunch)}-এর দিকে`)}</dd>
            <dt className="font-semibold">{t("Dinner", "রাতের খাবার")}</dt>
            <dd>{t(`${time(meals.dinnerFrom)} to ${time(meals.dinnerBy)}`, `${time(meals.dinnerFrom)} থেকে ${time(meals.dinnerBy)}`)}</dd>
          </dl>
          <p className="text-sm text-muted-foreground">
            {t(
              "Based on your wake time and bedtime. Dinner ends 2 to 3 hours before bed.",
              "আপনার ওঠা আর ঘুমের সময় ধরে হিসাব। রাতের খাবার ঘুমের ২-৩ ঘণ্টা আগে।",
            )}
          </p>
        </section>
      )}

      <section aria-labelledby="water-title" className={CARD}>
        <h2 id="water-title" className="text-xl">{t("Water today", "আজ পানি")}</h2>
        <p role="status" className="text-lg font-semibold">
          {t(`${glasses} ${glasses === 1 ? "glass" : "glasses"} 💧`, `${num(glasses)} গ্লাস 💧`)}
        </p>
        <div className="flex gap-3">
          <Button className="h-auto min-h-14 flex-1 shrink text-base whitespace-normal" onClick={() => setWater(glasses + 1)}>
            {t("Add a glass", "এক গ্লাস যোগ করুন")}
          </Button>
          {/* aria-disabled, so focus stays here when the count reaches zero. */}
          <Button
            variant="ghost"
            className="h-auto min-h-14 px-6 text-base aria-disabled:opacity-50"
            aria-disabled={glasses === 0}
            onClick={() => setWater(glasses - 1)}
          >
            {t("Undo", "ফিরিয়ে নিন")}
          </Button>
        </div>
        {failed && <p role="alert">{t("We couldn't save that on this device.", "এই ডিভাইসে সেভ করা গেল না।")}</p>}
        <p className="text-sm text-muted-foreground">
          {evening
            ? t("It's evening: small sips now, so you don't wake up in the night.", "এখন সন্ধ্যা: অল্প অল্প খান, যাতে রাতে ঘুম না ভাঙে।")
            : t("Drink through the day, when you're thirsty.", "সারাদিনে তেষ্টা পেলে পানি খান।")}
        </p>
      </section>

      {[
        { id: "helps", title: ["Can help", "সাহায্য করতে পারে"], items: HELPS, mark: "🌿" },
        { id: "hurts", title: ["Can get in the way", "ঘুমে বাধা দিতে পারে"], items: HURTS, mark: "⚠️" },
      ].map(({ id, title, items, mark }) => (
        <section key={id} aria-labelledby={`${id}-title`} className={CARD}>
          <h2 id={`${id}-title`} className="text-xl">{t(title[0], title[1])}</h2>
          <ul className="flex flex-col gap-2">
            {items.map(([en, bn]) => (
              <li key={en} className="flex gap-2">
                <span aria-hidden>{mark}</span>
                {t(en, bn)}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-center text-sm text-muted-foreground">
        {t(
          "General ideas, not a diet plan, and not yet reviewed by a nutritionist. If you have a health condition, ask a professional.",
          "এগুলো সাধারণ ধারণা, ডায়েট প্ল্যান নয়, এখনো কোনো পুষ্টিবিদ যাচাই করেননি। কোনো রোগ থাকলে বিশেষজ্ঞের পরামর্শ নিন।",
        )}
      </p>
    </div>
  );
}
