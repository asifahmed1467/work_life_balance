"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { BookOpenText, MoonStar, Utensils } from "lucide-react";
import { localDateKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { FocusTimer } from "./balance/FocusTimer";
import { Shutdown } from "./balance/Shutdown";
import { Wheel } from "./balance/Wheel";
import { useMounted } from "./shared";

const MORE = [
  { href: "/nutrition", icon: Utensils, en: "Eat for sleep", bn: "ঘুমের জন্য খাওয়া" },
  { href: "/challenges", icon: MoonStar, en: "Detox challenges", bn: "ডিটক্স চ্যালেঞ্জ" },
  { href: "/learn", icon: BookOpenText, en: "Short reads", bn: "ছোট লেখা" },
];

export function Balance() {
  const t = useT();
  const mounted = useMounted();
  const today = localDateKey();
  // null means "nothing saved yet"; undefined means still loading.
  const log = useLiveQuery(async () => (await db.dayLogs.get(today)) ?? null, [today]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-center text-3xl">{t("Balance your day", "দিনের ভারসাম্য")}</h1>

      <ul className="grid grid-cols-3 gap-3">
        {MORE.map(({ href, icon: Icon, en, bn }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full min-h-20 flex-col items-center justify-center gap-2 rounded-3xl bg-card p-3 text-center text-sm font-semibold ring-1 ring-border hover:ring-ring"
            >
              <Icon aria-hidden className="size-6" />
              {t(en, bn)}
            </Link>
          </li>
        ))}
      </ul>

      <FocusTimer />
      {mounted && log !== undefined && (
        <>
          <Shutdown today={today} log={log} />
          <Wheel today={today} log={log} />
        </>
      )}
    </div>
  );
}
