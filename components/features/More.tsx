"use client";

import Link from "next/link";
import { BookOpenText, ChevronRight, Info, MoonStar, Scale, Settings, Utensils } from "lucide-react";
import { useT } from "@/lib/i18n";

const LINKS = [
  { href: "/balance", icon: Scale, en: "Balance", bn: "ভারসাম্য" },
  { href: "/nutrition", icon: Utensils, en: "Eat for sleep", bn: "ঘুমের জন্য খাওয়া" },
  { href: "/challenges", icon: MoonStar, en: "Detox challenges", bn: "ডিটক্স চ্যালেঞ্জ" },
  { href: "/learn", icon: BookOpenText, en: "Short reads", bn: "ছোট লেখা" },
  { href: "/profile", icon: Settings, en: "Settings", bn: "সেটিংস" },
  { href: "/about", icon: Info, en: "About", bn: "পরিচিতি" },
];

export function More() {
  const t = useT();
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-center text-3xl">{t("More", "আরও")}</h1>
      <ul className="flex flex-col gap-3">
        {LINKS.map(({ href, icon: Icon, en, bn }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-16 items-center gap-4 rounded-3xl bg-card p-5 text-lg font-semibold text-card-foreground ring-1 ring-border hover:ring-ring"
            >
              <Icon aria-hidden className="size-6" />
              <span className="flex-1">{t(en, bn)}</span>
              <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
