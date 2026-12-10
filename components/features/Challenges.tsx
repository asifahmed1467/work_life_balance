"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useRef, useState } from "react";
import { MoonPhase } from "@/components/animations/MoonPhase";
import { Button } from "@/components/ui/button";
import { CHALLENGES, PHONE_HELP, type Challenge } from "@/content/challenges";
import { challengeState } from "@/lib/challenges";
import { localDateKey } from "@/lib/dates";
import { db, startChallenge, toggleChallengeDay, type ChallengeProgress } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { useMounted, useNumber } from "./shared";

export function Challenges() {
  const t = useT();
  const mounted = useMounted();
  const saved = useLiveQuery(() => db.challenges.toArray());

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-center text-3xl">{t("Detox challenges", "ডিটক্স চ্যালেঞ্জ")}</h1>
      <p className="text-center text-muted-foreground">
        {t("Miss a day? That's fine. Carry on where you were.", "একদিন বাদ গেল? সমস্যা নেই। যেখানে ছিলেন সেখান থেকে চালিয়ে যান।")}
      </p>

      {mounted && saved && CHALLENGES.map((c) => <ChallengeCard key={c.id} challenge={c} progress={saved.find((p) => p.id === c.id)} />)}

      {PHONE_HELP.map((help) => (
        <details key={help.id} className="rounded-3xl bg-card px-5 ring-1 ring-border">
          {/* A list item, not flex, so the open/close triangle stays. */}
          <summary className="min-h-14 cursor-pointer py-4 font-semibold">{t(...help.title)}</summary>
          <ol className="mb-4 flex list-decimal flex-col gap-2 pl-5">
            {help.steps.map((step) => (
              <li key={step[0]}>{t(...step)}</li>
            ))}
          </ol>
          <p className="mb-4 text-sm text-muted-foreground">
            {t("Menu names vary a little between phones and versions.", "ফোন আর ভার্সনভেদে মেনুর নাম একটু আলাদা হতে পারে।")}
          </p>
        </details>
      ))}
    </div>
  );
}

function ChallengeCard({ challenge, progress }: { challenge: Challenge; progress?: ChallengeProgress }) {
  const t = useT();
  const num = useNumber();
  const [failed, setFailed] = useState(false);
  // "Start" disappears when tapped, so focus moves on to the first day's button.
  const started = useRef(false);
  const focusAfterStart = useCallback((node: HTMLButtonElement | null) => {
    if (!node || !started.current) return;
    started.current = false;
    node.focus({ preventScroll: true });
  }, []);
  const title = t(...challenge.title);
  const today = localDateKey();
  const days = challenge.tasks.length;
  const { count, doneToday, taskIndex, moon, finished } = challengeState(progress ?? { done: [] }, days, today);
  const save = (work: Promise<void>) =>
    work.then(
      () => setFailed(false),
      () => setFailed(true),
    );

  return (
    <section aria-labelledby={challenge.id} className="flex flex-col gap-3 rounded-3xl bg-card p-5 ring-1 ring-border">
      <div className="flex items-center gap-4">
        <MoonPhase value={moon} />
        <div>
          <h2 id={challenge.id} className="text-xl">{t(...challenge.title)}</h2>
          <p className="text-sm text-muted-foreground">
            {progress
              ? t(`${count} of ${days} days done`, `${num(days)} দিনের মধ্যে ${num(count)} দিন হয়েছে`)
              : t(...challenge.about)}
          </p>
        </div>
      </div>

      {!progress ? (
        <Button
          className="min-h-14 w-full text-base"
          aria-label={t(`Start: ${challenge.title[0]}`, `শুরু করি: ${challenge.title[1]}`)}
          onClick={() => {
            started.current = true;
            save(startChallenge(challenge.id, today));
          }}
        >
          {t("Start", "শুরু করি")}
        </Button>
      ) : finished && !doneToday ? (
        <p className="font-semibold">{t("All done. Keep what helped 🌕", "সব শেষ। যা কাজে লেগেছে, রেখে দিন 🌕")}</p>
      ) : (
        <>
          <p>
            <span className="font-semibold">{t(`Day ${taskIndex + 1}: `, `দিন ${num(taskIndex + 1)}: `)}</span>
            {t(...challenge.tasks[taskIndex])}
          </p>
          <Button
            ref={focusAfterStart}
            variant={doneToday ? "secondary" : "default"}
            aria-label={`${doneToday ? t("Done for today", "আজকেরটা হয়েছে") : t("I did it", "করেছি")}: ${title}`}
            className="min-h-14 w-full text-base"
            onClick={() => save(toggleChallengeDay(challenge.id, today))}
          >
            {doneToday ? t("✓ Done for today", "✓ আজকেরটা হয়েছে") : t("I did it", "করেছি")}
          </Button>
        </>
      )}
      {failed && <p role="alert">{t("We couldn't save that on this device.", "এই ডিভাইসে সেভ করা গেল না।")}</p>}
    </section>
  );
}
