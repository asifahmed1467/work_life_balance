"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { lastDayKeys } from "@/lib/dates";
import { db } from "@/lib/db";
import { windDownGain } from "@/lib/guide";
import { useLanguage, useT } from "@/lib/i18n";
import { SLEEP_FACES } from "./ratings";
import { useNumber } from "./shared";

/** Seven nights of sleep quality: bar height, number and face, so colour is never the only cue. */
export function WeekHeatmap() {
  const t = useT();
  const num = useNumber();
  const locale = useLanguage((s) => s.language) === "bn" ? "bn-BD" : "en-US";
  const days = lastDayKeys(7);
  const logs = useLiveQuery(
    () => db.sleepLogs.where("date").between(days[0], days[6], true, true).toArray(),
    [days[0]],
  );
  const byDate = new Map(logs?.map((log) => [log.date, log]));

  const gain = Math.round((windDownGain(logs ?? []) ?? 0) * 10) / 10;

  const format = (key: string, weekday: "short" | "long") => {
    const [y, m, d] = key.split("-").map(Number);
    return new Intl.DateTimeFormat(locale, { weekday }).format(new Date(y, m - 1, d));
  };

  return (
    <section aria-labelledby="week-title" className="rounded-3xl bg-card p-4 text-card-foreground ring-1 ring-border">
      <h2 id="week-title" className="mb-3 text-center text-lg">{t("Your last 7 nights", "গত ৭ রাত")}</h2>
      {gain >= 0.5 && (
        <p className="mb-3 rounded-2xl bg-muted p-3 text-center text-sm font-semibold text-foreground">
          {t(
            `You slept about ${gain} h more on nights you used the wind-down.`,
            `ঘুমের প্রস্তুতি নেওয়া রাতগুলোতে আপনি প্রায় ${num(gain)} ঘণ্টা বেশি ঘুমিয়েছেন।`,
          )}
        </p>
      )}
      <ul className="grid grid-cols-7 gap-1">
        {days.map((key) => {
          const log = byDate.get(key);
          const q = log?.quality;
          const face = q ? SLEEP_FACES[q - 1] : undefined;
          const summary = [
            format(key, "long"),
            face && q
              ? t(`slept ${face.en.toLowerCase()}, ${q} of 5`, `ঘুম ${face.bn}, ${num(5)}-এ ${num(q)}`)
              : t("not logged", "লেখা হয়নি"),
            log?.hoursSlept !== undefined ? t(`${log.hoursSlept} hours`, `${num(log.hoursSlept)} ঘণ্টা`) : "",
            log?.windDownUsed ? t("used wind-down", "ঘুমের প্রস্তুতি নিয়েছিলেন") : "",
          ];
          return (
            <li key={key} className="flex flex-col items-center gap-1 text-xs">
              <span className="sr-only">{summary.filter(Boolean).join(", ")}</span>
              <span aria-hidden className="flex h-20 w-full items-end overflow-hidden rounded-lg bg-muted ring-1 ring-border">
                <span className="w-full bg-ring dark:bg-primary" style={{ height: `${(q ?? 0) * 20}%` }} />
              </span>
              <span aria-hidden className="text-lg leading-6">{face?.emoji ?? "·"}</span>
              <span aria-hidden className="font-semibold">{q ? num(q) : "–"}</span>
              <span aria-hidden>{format(key, "short")}</span>
              <span aria-hidden className="h-4">{log?.windDownUsed ? "🌙" : ""}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        {t(
          "Taller bar = better sleep (1 to 5). 🌙 = wind-down used.",
          "লম্বা দাগ = ভালো ঘুম (১ থেকে ৫)। 🌙 = ঘুমের প্রস্তুতি নেওয়া হয়েছে।",
        )}
      </p>
    </section>
  );
}
