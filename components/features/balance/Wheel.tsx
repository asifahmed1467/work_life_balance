"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adjustHours, AREAS, NO_HOURS, totalHours } from "@/lib/balance";
import { updateDayLog, type DayLog } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { useNumber } from "../shared";

const R = 38;
const CIRCLE = 2 * Math.PI * R;
const GAP = 1.5; // surface gap between slices, in SVG units

export function Wheel({ today, log }: { today: string; log: DayLog | null }) {
  const t = useT();
  const num = useNumber();
  const [failed, setFailed] = useState(false);
  // The area last changed, so the live region speaks after a tap and not on load.
  const [changed, setChanged] = useState<(typeof AREAS)[number]["id"]>();
  const hours = log?.hours ?? NO_HOURS;
  const total = totalHours(hours);

  const change = (area: (typeof AREAS)[number]["id"], delta: number) =>
    updateDayLog(today, { hours: adjustHours(hours, area, delta) }).then(
      () => {
        setFailed(false);
        setChanged(area);
      },
      () => setFailed(true),
    );

  const full = total >= 24;
  const fullNote = t(
    "All 24 hours are placed. Take one away to add elsewhere.",
    "২৪ ঘণ্টাই ভাগ হয়ে গেছে। অন্য কোথাও যোগ করতে হলে কোনোটা থেকে কমান।",
  );
  const area = AREAS.find((a) => a.id === changed);
  const spoken = area
    ? t(
        `${area.en}: ${hours[area.id]} ${hours[area.id] === 1 ? "hour" : "hours"}. ${total} of 24 hours.`,
        `${area.bn}: ${num(hours[area.id])} ঘণ্টা। ২৪ ঘণ্টার মধ্যে ${num(total)}।`,
      )
    : "";

  const slices = AREAS.map((area, i) => {
    const before = AREAS.slice(0, i).reduce((sum, a) => sum + hours[a.id], 0);
    return { ...area, color: `var(--series-${i + 1})`, start: (before / 24) * CIRCLE, length: (hours[area.id] / 24) * CIRCLE };
  });

  return (
    <section aria-labelledby="wheel-title" className="flex flex-col gap-3 rounded-3xl bg-card p-5 ring-1 ring-border">
      <h2 id="wheel-title" className="text-center text-xl">{t("Today's balance", "আজকের ভারসাম্য")}</h2>

      {/* The rows below carry the same values as text, so the ring is not announced. */}
      <div aria-hidden className="relative mx-auto size-44">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r={R} fill="none" stroke="var(--muted)" strokeWidth="14" />
          {slices
            .filter((s) => s.length > 0)
            .map((s) => (
              <circle
                key={s.id}
                cx="50"
                cy="50"
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth="14"
                strokeDasharray={`${Math.max(0, s.length - GAP)} ${CIRCLE}`}
                strokeDashoffset={-s.start}
              >
                <title>{`${t(s.en, s.bn)}: ${num(hours[s.id])}`}</title>
              </circle>
            ))}
        </svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-3xl">{num(total)}</span>
          <span className="text-xs text-muted-foreground">{t("of 24 hours", "২৪ ঘণ্টার মধ্যে")}</span>
        </p>
      </div>

      <ul className="flex flex-col gap-2">
        {slices.map((s) => (
          <li key={s.id} className="flex items-center gap-2">
            <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: s.color }} />
            <span className="flex-1">{t(s.en, s.bn)}</span>
            <Button
              variant="secondary"
              className="size-12 aria-disabled:opacity-50"
              aria-disabled={hours[s.id] === 0}
              aria-label={t(`One hour less: ${s.en}`, `এক ঘণ্টা কমান: ${s.bn}`)}
              onClick={() => change(s.id, -1)}
            >
              <Minus aria-hidden />
            </Button>
            <span className="w-8 text-center font-semibold tabular-nums">
              {num(hours[s.id])}
              <span className="sr-only">{t(" hours", " ঘণ্টা")}</span>
            </span>
            <Button
              variant="secondary"
              className="size-12 aria-disabled:opacity-50"
              aria-disabled={full}
              aria-label={t(`One hour more: ${s.en}`, `এক ঘণ্টা বাড়ান: ${s.bn}`)}
              onClick={() => change(s.id, 1)}
            >
              <Plus aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        {spoken}
        {area && full && ` ${fullNote}`}
      </p>
      {full && <p className="text-center text-sm font-semibold">{fullNote}</p>}
      <p className="text-center text-sm text-muted-foreground">
        {t("There's no perfect split. Just notice where the day went.", "নিখুঁত ভাগ বলে কিছু নেই। শুধু খেয়াল করুন দিনটা কোথায় গেল।")}
      </p>
      {failed && <p role="alert">{t("We couldn't save that on this device.", "এই ডিভাইসে সেভ করা গেল না।")}</p>}
    </section>
  );
}
