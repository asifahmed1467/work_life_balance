"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { localDateKey } from "@/lib/dates";
import { db, upsertSleepLog, type Rating } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { GuideLabel, TipCard, useTips } from "./MiraTip";
import { SLEEP_FACES } from "./ratings";
import { Choice, useNumber } from "./shared";

const MOODS: [Rating, string, string, string][] = [
  [1, "😞", "Very low", "খুব খারাপ"],
  [2, "😕", "Low", "খারাপ"],
  [3, "😐", "Okay", "মোটামুটি"],
  [4, "🙂", "Good", "ভালো"],
  [5, "😊", "Great", "দারুণ"],
];

export function MorningCheckIn() {
  const t = useT();
  const num = useNumber();
  const today = localDateKey();
  const log = useLiveQuery(async () => (await db.sleepLogs.get(today)) ?? null, [today]);
  const tips = useTips();
  const [quality, setQuality] = useState<Rating>();
  const [hours, setHours] = useState(7);
  const [mood, setMood] = useState<Rating>();
  const [editing, setEditing] = useState(false);
  const [failed, setFailed] = useState(false);
  // After a tap, each new view takes focus; opening the page does not move it.
  const acted = useRef(false);
  const focusIfActed = useCallback((node: HTMLElement | null) => {
    if (acted.current) node?.focus({ preventScroll: true });
  }, []);

  if (log === undefined) return null;

  const save = () =>
    upsertSleepLog(today, { quality, hoursSlept: hours, mood }).then(
      () => {
        setEditing(false);
        setQuality(undefined);
        setFailed(false);
      },
      () => setFailed(true),
    );

  if (log?.quality && !editing) {
    return (
      <section className="flex flex-col gap-3 text-center">
        <p key="saved" ref={focusIfActed} tabIndex={-1} role="status" className="text-lg font-semibold outline-none">
          {t("Saved. Good morning ☀️", "সেভ হয়েছে। শুভ সকাল ☀️")}
        </p>
        {tips && (
          <div className="flex flex-col gap-2 text-left">
            <GuideLabel />
            <TipCard tip={tips[0]} />
          </div>
        )}
        <Button
          variant="ghost"
          className="min-h-12"
          onClick={() => {
            acted.current = true;
            setQuality(log.quality);
            setHours(log.hoursSlept ?? 7);
            setMood(log.mood);
            setEditing(true);
          }}
        >
          {t("Change my answer", "উত্তর বদলাই")}
        </Button>
      </section>
    );
  }

  if (!quality) {
    return (
      <section aria-labelledby="morning-q" className="flex flex-col gap-4 text-center">
        <h2 key="question" ref={focusIfActed} tabIndex={-1} id="morning-q" className="text-xl outline-none">{t("How did you sleep?", "ঘুম কেমন হলো?")}</h2>
        <div className="flex gap-2">
          {SLEEP_FACES.map((face) => (
            <button
              key={face.value}
              type="button"
              onClick={() => {
                acted.current = true;
                setQuality(face.value);
              }}
              aria-label={t(face.en, face.bn)}
              className="min-h-16 min-w-0 flex-1 rounded-2xl bg-card text-3xl ring-1 ring-border hover:ring-ring"
            >
              <span aria-hidden>{face.emoji}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  const face = SLEEP_FACES[quality - 1];
  const step = (delta: number) => setHours((h) => Math.min(14, Math.max(0, h + delta)));

  return (
    <section aria-labelledby="hours-q" className="flex flex-col items-center gap-4 text-center">
      <button
        type="button"
        onClick={() => setQuality(undefined)}
        className="min-h-12 text-muted-foreground underline underline-offset-4"
      >
        {face.emoji} {t(face.en, face.bn)} · {t("change", "বদলান")}
      </button>
      <h2 key="hours" ref={focusIfActed} tabIndex={-1} id="hours-q" className="text-xl outline-none">{t("About how many hours?", "আনুমানিক কত ঘণ্টা?")}</h2>
      <div className="flex items-center gap-4">
        <Button variant="secondary" className="size-14 rounded-full text-2xl" onClick={() => step(-0.5)} aria-label={t("Half an hour less", "আধা ঘণ্টা কম")}>
          −
        </Button>
        <output aria-live="polite" className="w-28 text-3xl font-semibold">
          {t(`${hours} h`, `${num(hours)} ঘণ্টা`)}
        </output>
        <Button variant="secondary" className="size-14 rounded-full text-2xl" onClick={() => step(0.5)} aria-label={t("Half an hour more", "আধা ঘণ্টা বেশি")}>
          +
        </Button>
      </div>
      <div role="group" aria-labelledby="mood-q" className="flex w-full flex-col gap-2">
        <h3 id="mood-q" className="text-base">{t("And your mood this morning? (optional)", "আর আজ সকালে মন কেমন? (ঐচ্ছিক)")}</h3>
        <div className="flex gap-2">
          {MOODS.map(([value, emoji, en, bn]) => (
            <Choice
              key={value}
              selected={mood === value}
              onClick={() => setMood(mood === value ? undefined : value)}
              aria-label={t(en, bn)}
              className="min-w-0 flex-1 !px-0 text-2xl"
            >
              <span aria-hidden>{emoji}</span>
            </Choice>
          ))}
        </div>
      </div>
      <Button className="min-h-14 w-full text-base" onClick={save}>
        {t("Save", "সেভ করুন")}
      </Button>
      {failed && <p role="alert">{t("We couldn't save that on this device.", "এই ডিভাইসে সেভ করা গেল না।")}</p>}
    </section>
  );
}
