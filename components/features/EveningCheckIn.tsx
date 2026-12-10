"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { eveningDateKey } from "@/lib/dates";
import { db, saveEveningCheckIn, type Rating } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { Choice } from "./shared";

type Option = [value: number, en: string, bn: string];

const QUESTIONS: { en: string; bn: string; options: Option[] }[] = [
  {
    en: "How is your mood?",
    bn: "মন কেমন আছে?",
    options: [[1, "😞 Very low", "😞 খুব খারাপ"], [2, "😕 Low", "😕 খারাপ"], [3, "😐 Okay", "😐 মোটামুটি"], [4, "🙂 Good", "🙂 ভালো"], [5, "😊 Great", "😊 দারুণ"]],
  },
  {
    en: "How much energy do you have?",
    bn: "শরীরে শক্তি কেমন?",
    options: [[1, "Empty", "একদম নেই"], [2, "Low", "কম"], [3, "Okay", "মোটামুটি"], [4, "Good", "ভালো"], [5, "Full", "ভরপুর"]],
  },
  {
    en: "How stressed do you feel?",
    bn: "কতটা চাপ লাগছে?",
    options: [[1, "Not at all", "একদম না"], [2, "A little", "একটু"], [3, "Some", "মাঝামাঝি"], [4, "Quite a lot", "বেশ"], [5, "Very much", "অনেক"]],
  },
  {
    en: "Roughly how long on screens today, outside work?",
    bn: "আজ কাজের বাইরে স্ক্রিনে আনুমানিক কতক্ষণ?",
    options: [[30, "Under 1 hour", "১ ঘণ্টার কম"], [90, "1 to 2 hours", "১ থেকে ২ ঘণ্টা"], [180, "3 to 4 hours", "৩ থেকে ৪ ঘণ্টা"], [300, "5 hours or more", "৫ ঘণ্টা বা বেশি"]],
  },
];

export function EveningCheckIn() {
  const t = useT();
  const date = eveningDateKey();
  const saved = useLiveQuery(async () => (await db.moodLogs.where("date").equals(date).count()) > 0, [date]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [editing, setEditing] = useState(false);
  const [failed, setFailed] = useState(false);
  // After a tap, each new view takes focus; opening the page does not move it.
  const acted = useRef(false);
  const focusIfActed = useCallback((node: HTMLElement | null) => {
    if (acted.current) node?.focus({ preventScroll: true });
  }, []);

  if (saved === undefined) return null;

  const submit = async (all: number[]) => {
    const [mood, energy, stress] = all as Rating[];
    try {
      await saveEveningCheckIn({ mood, energy, stress, screenTimeEstimate: all[3] });
      setFailed(false);
      setEditing(false);
    } catch {
      setFailed(true);
    }
    setAnswers([]);
  };

  const answer = (value: number) => {
    acted.current = true;
    const all = [...answers, value];
    if (all.length === QUESTIONS.length) void submit(all);
    else setAnswers(all);
  };

  if (saved && !editing) {
    return (
      <section className="flex flex-col gap-3 text-center">
        <p key="saved" ref={focusIfActed} tabIndex={-1} role="status" className="text-lg font-semibold outline-none">
          {t("Noted. Thank you for checking in 🌙", "লিখে রাখা হলো। জানানোর জন্য ধন্যবাদ 🌙")}
        </p>
        <Button variant="ghost" className="min-h-12" onClick={() => {
            acted.current = true;
            setEditing(true);
          }}>
          {t("Change my answers", "উত্তর বদলাই")}
        </Button>
      </section>
    );
  }

  const question = QUESTIONS[answers.length];

  return (
    <section className="flex flex-col gap-3">
      <h2
        key={answers.length}
        ref={focusIfActed}
        tabIndex={-1}
        className="text-center text-xl outline-none"
      >
        {t(question.en, question.bn)}
      </h2>
      {question.options.map(([value, en, bn]) => (
        <Choice key={`${answers.length}-${value}`} onClick={() => answer(value)}>
          {t(en, bn)}
        </Choice>
      ))}
      <div className="flex justify-between">
        <Button variant="ghost" className="min-h-12" disabled={answers.length === 0} onClick={() => setAnswers((a) => a.slice(0, -1))}>
          {t("Back", "পেছনে")}
        </Button>
        {answers.length === 3 && (
          <Button variant="ghost" className="min-h-12" onClick={() => void submit(answers)}>
            {t("Skip and save", "বাদ দিয়ে সেভ করুন")}
          </Button>
        )}
      </div>
      {failed && <p role="alert">{t("We couldn't save that on this device.", "এই ডিভাইসে সেভ করা গেল না।")}</p>}
    </section>
  );
}
