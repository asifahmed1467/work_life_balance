"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { DEFAULT_PROFILE, getProfile, saveProfile, type MainStruggle, type WorkType } from "@/lib/db";
import { useLanguage, useT, type Language } from "@/lib/i18n";
import { bedtimesFor, caffeineCutoff, closestToGoal, displayTime, parseTime } from "@/lib/sleep-math";
import { Choice, StepHeading, useNumber } from "./shared";

const GOALS = [7, 7.5, 8, 9];
const STRUGGLES: { value: MainStruggle; en: string; bn: string }[] = [
  { value: "scrolling", en: "📱 Late-night scrolling", bn: "📱 রাত জেগে স্ক্রল করা" },
  { value: "stress", en: "💭 Stress or worry", bn: "💭 দুশ্চিন্তা বা চাপ" },
  { value: "work", en: "💼 Work or study running late", bn: "💼 কাজ বা পড়া রাত পর্যন্ত গড়ায়" },
  { value: "diet", en: "🍵 Food and caffeine", bn: "🍵 খাওয়াদাওয়া আর চা-কফি" },
];
const WORK: { value: WorkType; en: string; bn: string }[] = [
  { value: "student", en: "Student", bn: "শিক্ষার্থী" },
  { value: "office", en: "Office job", bn: "অফিসে চাকরি" },
  { value: "remote", en: "Work from home", bn: "বাসা থেকে কাজ" },
  { value: "shift", en: "Shift work", bn: "শিফটের কাজ" },
];
const TOTAL = 5;

export function Onboarding() {
  const t = useT();
  const num = useNumber();
  const setLanguage = useLanguage((s) => s.setLanguage);
  const language = useLanguage((s) => s.language);
  const profile = useLiveQuery(getProfile);
  const [step, setStep] = useState(0);
  const [wakeEdit, setWake] = useState<string | null>(null);
  const [goal, setGoal] = useState<number>();
  const [struggle, setStruggle] = useState<MainStruggle>();
  const [work, setWork] = useState<WorkType>();
  const [failed, setFailed] = useState(false);

  const wake = wakeEdit ?? profile?.wakeTime ?? DEFAULT_PROFILE.wakeTime;
  const next = () => setStep((s) => s + 1);

  const finish = async (choice: Language) => {
    setLanguage(choice);
    try {
      // Skipped questions are left as they were.
      await saveProfile({
        language: choice,
        ...(parseTime(wake) !== null && { wakeTime: wake }),
        // A bedtime picked for a different wake time no longer applies.
        ...(profile && parseTime(wake) !== null && wake !== profile.wakeTime && { targetBedtime: undefined }),
        ...(goal && { sleepGoalHours: goal }),
        ...(struggle && { mainStruggle: struggle }),
        ...(work && { workType: work }),
      });
    } catch {
      setFailed(true);
    }
    setStep(TOTAL);
  };

  if (step === TOTAL) {
    const plan = closestToGoal(
      bedtimesFor(wake),
      goal ?? profile?.sleepGoalHours ?? DEFAULT_PROFILE.sleepGoalHours,
    );
    const cutoff = plan && caffeineCutoff(plan.time);
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <span aria-hidden className="text-5xl">🌙</span>
        <StepHeading>{t("All set. Nice to meet you.", "সব ঠিক আছে। পরিচিত হয়ে ভালো লাগল।")}</StepHeading>
        {plan && cutoff && (
          <dl className="grid w-full grid-cols-2 gap-3">
            <div className="rounded-2xl bg-card p-4 text-card-foreground ring-1 ring-border">
              <dt className="text-sm text-muted-foreground">{t("Suggested bedtime", "ঘুমাতে যাওয়ার সময়")}</dt>
              <dd className="text-2xl font-semibold">{displayTime(plan.time, language)}</dd>
            </div>
            <div className="rounded-2xl bg-card p-4 text-card-foreground ring-1 ring-border">
              <dt className="text-sm text-muted-foreground">{t("Last tea or coffee", "শেষ চা বা কফি")}</dt>
              <dd className="text-2xl font-semibold">{displayTime(cutoff, language)}</dd>
            </div>
          </dl>
        )}
        <p className="text-muted-foreground">
          {failed
            ? t("We couldn't save on this device, but you can still use everything.", "এই ডিভাইসে সেভ করা গেল না, তবে সবকিছু ব্যবহার করতে পারবেন।")
            : t("Next, pick a bedtime that suits your mornings.", "এবার সকালের সাথে মিলিয়ে একটা ঘুমের সময় বেছে নিন।")}
        </p>
        <Button asChild className="min-h-14 w-full text-base">
          <Link href="/sleep/schedule">{t("Choose my bedtime", "ঘুমের সময় বেছে নিই")}</Link>
        </Button>
        <Button asChild variant="ghost" className="min-h-12 w-full">
          <Link href="/sleep">{t("Start winding down", "ঘুমের প্রস্তুতি শুরু করি")}</Link>
        </Button>
      </div>
    );
  }

  const questions = [
    t("When do you usually need to wake up?", "সাধারণত কখন ঘুম থেকে উঠতে হয়?"),
    t("How much sleep would feel good?", "কতটা ঘুম হলে ভালো লাগবে?"),
    t("What makes rest hardest?", "বিশ্রামে সবচেয়ে বেশি বাধা কী?"),
    t("What do your days look like?", "আপনার দিনগুলো কেমন কাটে?"),
    t("Which language do you prefer?", "কোন ভাষা পছন্দ করেন?"),
  ];

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div>
        <p className="mb-2 text-center text-sm text-muted-foreground">
          {t(`Question ${step + 1} of ${TOTAL}`, `প্রশ্ন ${num(step + 1)} / ${num(TOTAL)}`)}
        </p>
        <Progress value={((step + 1) / TOTAL) * 100} aria-label={t("Progress", "অগ্রগতি")} />
      </div>

      <div className="flex flex-1 flex-col justify-center gap-5">
        <StepHeading key={step}>{questions[step]}</StepHeading>

        {step === 0 && (
          <>
            <Input
              type="time"
              value={wake}
              onChange={(e) => setWake(e.target.value)}
              aria-label={t("Wake-up time", "ওঠার সময়")}
              className="mx-auto max-w-48 text-center text-2xl md:text-2xl"
            />
            <Button className="min-h-14 text-base" disabled={parseTime(wake) === null} onClick={next}>
              {t("Next", "পরের ধাপ")}
            </Button>
          </>
        )}

        {step === 1 && (
          <div className="grid grid-cols-2 gap-3">
            {GOALS.map((hours) => (
              <Choice key={hours} selected={goal === hours} onClick={() => { setGoal(hours); next(); }}>
                {t(`${hours} hours`, `${num(hours)} ঘণ্টা`)}
              </Choice>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-3">
            {STRUGGLES.map((o) => (
              <Choice key={o.value} selected={struggle === o.value} onClick={() => { setStruggle(o.value); next(); }}>
                {t(o.en, o.bn)}
              </Choice>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-3">
            {WORK.map((o) => (
              <Choice key={o.value} selected={work === o.value} onClick={() => { setWork(o.value); next(); }}>
                {t(o.en, o.bn)}
              </Choice>
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-3">
            <Choice lang="en" selected={language === "en"} onClick={() => finish("en")}>English</Choice>
            <Choice lang="bn" selected={language === "bn"} onClick={() => finish("bn")}>বাংলা</Choice>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <Button variant="ghost" className="min-h-12" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          {t("Back", "পেছনে")}
        </Button>
        <Button
          variant="ghost"
          className="min-h-12"
          onClick={() => (step === TOTAL - 1 ? void finish(language) : next())}
        >
          {t("Skip", "এড়িয়ে যান")}
        </Button>
      </div>
    </div>
  );
}
