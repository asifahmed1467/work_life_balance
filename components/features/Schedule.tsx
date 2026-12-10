"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEFAULT_PROFILE, getProfile, saveProfile } from "@/lib/db";
import { useLanguage, useT } from "@/lib/i18n";
import { bedtimesFor, closestToGoal, displayTime } from "@/lib/sleep-math";
import { BedtimeReminder } from "./BedtimeReminder";
import { Choice, useNumber } from "./shared";

export function Schedule() {
  const t = useT();
  const num = useNumber();
  const language = useLanguage((s) => s.language);
  const profile = useLiveQuery(getProfile);
  const [edited, setEdited] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const wake = edited ?? profile?.wakeTime ?? DEFAULT_PROFILE.wakeTime;
  const options = bedtimesFor(wake);
  const best = closestToGoal(options, profile?.sleepGoalHours ?? DEFAULT_PROFILE.sleepGoalHours);
  // A saved bedtime only counts as selected for the wake time it was chosen with.
  const selected = wake === profile?.wakeTime ? profile.targetBedtime : undefined;

  const choose = (time: string) =>
    saveProfile({ wakeTime: wake, targetBedtime: time }).then(
      () => setFailed(false),
      () => setFailed(true),
    );

  let status = "";
  if (failed) status = t("We couldn't save that on this device.", "এই ডিভাইসে সেভ করা গেল না।");
  else if (selected) {
    status = t(
      `Bedtime saved: ${displayTime(selected, "en")} 🌙`,
      `ঘুমের সময় সেভ হয়েছে: ${displayTime(selected, "bn")} 🌙`,
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-center text-3xl">{t("Your sleep schedule", "আপনার ঘুমের সময়সূচি")}</h1>

      <div className="flex flex-col items-center gap-2">
        <Label htmlFor="wake" className="text-base">
          {t("I want to wake up at", "আমি উঠতে চাই")}
        </Label>
        <Input
          id="wake"
          type="time"
          value={wake}
          onChange={(e) => setEdited(e.target.value)}
          className="max-w-48 text-center text-xl md:text-xl"
        />
      </div>

      {options.length === 0 ? (
        <p className="text-center text-muted-foreground">
          {t("Pick a wake-up time to see bedtimes.", "ঘুমাতে যাওয়ার সময় দেখতে ওঠার সময় দিন।")}
        </p>
      ) : (
        <>
          <h2 className="text-center text-lg">{t("Tap a bedtime", "ঘুমাতে যাওয়ার সময় বেছে নিন")}</h2>
          <ul className="flex flex-col gap-3">
            {options.map((option) => (
              <li key={option.cycles}>
                <Choice
                  selected={selected === option.time}
                  onClick={() => choose(option.time)}
                  className="flex w-full flex-col items-center"
                >
                  <span className="text-2xl">{displayTime(option.time, language)}</span>
                  <span className="text-sm font-normal">
                    {t(
                      `${option.sleepHours} hours of sleep · ${option.cycles} cycles`,
                      `${num(option.sleepHours)} ঘণ্টা ঘুম · ${num(option.cycles)}টি চক্র`,
                    )}
                    {option.cycles === best?.cycles && t(" · closest to your goal", " · আপনার লক্ষ্যের কাছাকাছি")}
                  </span>
                </Choice>
              </li>
            ))}
          </ul>
        </>
      )}

      <p role="status" className="text-center font-semibold">{status}</p>
      <BedtimeReminder bedtime={profile?.targetBedtime} />
      <p className="text-center text-sm text-muted-foreground">
        {t(
          "Includes about 15 minutes to fall asleep. Sleep moves in cycles of roughly 90 minutes; yours may differ, and that's fine.",
          "ঘুম আসার জন্য প্রায় ১৫ মিনিট ধরা আছে। ঘুম মোটামুটি ৯০ মিনিটের চক্রে চলে; আপনার একটু আলাদা হতে পারে, সেটা স্বাভাবিক।",
        )}
      </p>
    </div>
  );
}
