"use client";

import { useEffect, useId } from "react";
import { Check, Lock } from "lucide-react";
import { useLanguage, useT } from "@/lib/i18n";
import { SKY_THEMES, setSkyTheme, unlockSkies, useSkyTheme, useUnlockedSkies, type SkyThemeId } from "./skyTheme";

/** Night-sky themes unlocked by the wind-down streak. */
export type ThemePickerProps = { nights: number };

const NAMES: Record<SkyThemeId, [string, string]> = {
  default: ["Starry night", "তারাভরা রাত"],
  rain: ["Rainy window", "বৃষ্টিভেজা জানালা"],
  aurora: ["Aurora", "মেরুজ্যোতি"],
  sundarbans: ["Sundarbans night", "সুন্দরবনের রাত"],
};

// Small still previews of each sky.
const SWATCH: Record<SkyThemeId, string> = {
  default: "radial-gradient(circle at 30% 30%, #f5d7a1 0 12%, transparent 14%), linear-gradient(180deg, #0b1026, #1e2a5a)",
  rain: "radial-gradient(circle at 30% 40%, rgba(225,230,255,.7) 0 6%, transparent 8%), radial-gradient(circle at 68% 66%, rgba(225,230,255,.6) 0 5%, transparent 7%), linear-gradient(180deg, #1e2a5a, #2a376b)",
  aurora: "radial-gradient(ellipse 90% 30% at 50% 30%, rgba(127,224,184,.75), transparent), radial-gradient(ellipse 80% 22% at 50% 52%, rgba(168,163,217,.6), transparent), linear-gradient(180deg, #0b1026, #1e2a5a)",
  sundarbans: "radial-gradient(circle at 62% 70%, #f6eba8 0 4%, transparent 6%), linear-gradient(180deg, #0b1026 0 58%, #070c1f 58% 80%, #0d1534 80%)",
};

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

export function ThemePicker({ nights }: ThemePickerProps) {
  const t = useT();
  const bangla = useLanguage((s) => s.language) === "bn";
  const num = (n: number) => (bangla ? String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]) : String(n));
  const headingId = useId();
  const selected = useSkyTheme();
  const unlocked = useUnlockedSkies();
  const safeNights = Number.isFinite(nights) ? Math.max(0, Math.floor(nights)) : 0;

  // Reaching a threshold unlocks for good; a later break never locks it again.
  useEffect(() => {
    unlockSkies(safeNights);
  }, [safeNights]);

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="text-xl">
        {t("Night-sky themes", "রাতের আকাশের থিম")}
      </h2>
      <p className="text-sm text-muted-foreground">
        {t(
          "Wind down a few nights in a row to open a new sky. Skies you open stay yours, even after a missed night.",
          "পরপর কয়েক রাত উইন্ড-ডাউন করলে নতুন আকাশ খোলে। একবার খোলা আকাশ আপনারই থাকে, কোনো রাত বাদ গেলেও।",
        )}
      </p>
      <div role="group" aria-labelledby={headingId} className="grid gap-3 sm:grid-cols-2">
        {SKY_THEMES.map(({ id, nights: needed }) => {
          const open = unlocked.has(id);
          const active = selected === id;
          const left = Math.max(1, needed - safeNights);
          const [en, bn] = NAMES[id];
          const status = active
            ? t("In use now", "এখন চালু আছে")
            : open
              ? t("Ready to use", "ব্যবহারের জন্য প্রস্তুত")
              : t(
                  `Opens after ${needed} wind-down nights in a row. ${left} more to go, whenever you're ready.`,
                  `পরপর ${num(needed)} রাত উইন্ড-ডাউন করলে খুলবে। আর ${num(left)} রাত, যখন আপনি প্রস্তুত।`,
                );
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              aria-disabled={!open || undefined}
              onClick={() => open && setSkyTheme(id)}
              className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border-2 bg-card p-3 text-left text-card-foreground transition-colors duration-500 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                active ? "border-ring" : "border-border"
              } ${open ? "hover:bg-accent" : "cursor-default"}`}
            >
              <span
                aria-hidden
                className={`relative flex size-12 shrink-0 items-center justify-center rounded-xl ${open ? "" : "opacity-60"}`}
                style={{ background: SWATCH[id] }}
              >
                {!open && <Lock className="size-5 text-[#f1effa]" />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{t(en, bn)}</span>
                <span className="text-sm text-muted-foreground">{status}</span>
              </span>
              {active && <Check aria-hidden className="size-5 shrink-0 text-ring" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}
