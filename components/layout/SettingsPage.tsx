"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Choice, useMounted } from "@/components/features/shared";
import { Button } from "@/components/ui/button";
import { deleteAllData, exportAllData } from "@/lib/db";
import { useLanguage, useT } from "@/lib/i18n";
import { isNight, THEME_KEY, type ThemeChoice } from "@/lib/theme";

async function download() {
  const blob = new Blob([JSON.stringify(await exportAllData(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "unwind-data.json";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SettingsPage() {
  const t = useT();
  const mounted = useMounted();
  const { language, setLanguage } = useLanguage();
  const [theme, setTheme] = useState<ThemeChoice>("auto");
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<"deleted" | "failed" | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "day" || saved === "night") setTheme(saved);
  }, []);

  const chooseTheme = (choice: ThemeChoice) => {
    localStorage.setItem(THEME_KEY, choice);
    document.documentElement.classList.toggle("dark", isNight(choice));
    setTheme(choice);
  };

  const remove = () =>
    deleteAllData()
      .then(() => setMessage("deleted"))
      .catch(() => setMessage("failed"))
      .finally(() => setConfirming(false));

  if (!mounted) return null;

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl">{t("Settings", "সেটিংস")}</h1>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl">{t("Language", "ভাষা")}</h2>
        <div className="grid grid-cols-2 gap-2">
          <Choice selected={language === "en"} onClick={() => setLanguage("en")} lang="en">English</Choice>
          <Choice selected={language === "bn"} onClick={() => setLanguage("bn")} lang="bn">বাংলা</Choice>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl">{t("Theme", "থিম")}</h2>
        <div className="grid grid-cols-3 gap-2">
          <Choice selected={theme === "auto"} onClick={() => chooseTheme("auto")}>{t("Auto", "স্বয়ংক্রিয়")}</Choice>
          <Choice selected={theme === "day"} onClick={() => chooseTheme("day")}>{t("Day", "দিন")}</Choice>
          <Choice selected={theme === "night"} onClick={() => chooseTheme("night")}>{t("Night", "রাত")}</Choice>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl">{t("Your data", "আপনার তথ্য")}</h2>
        <Button variant="secondary" onClick={() => download().catch(() => setMessage("failed"))}>
          {t("Download my data", "আমার তথ্য ডাউনলোড করুন")}
        </Button>
        {confirming ? (
          <div className="flex flex-col gap-2 rounded-2xl bg-card p-4 ring-1 ring-border">
            <p>{t("Delete your profile and all logs from this device? This cannot be undone.", "এই ডিভাইস থেকে আপনার প্রোফাইল ও সব হিসাব মুছে ফেলবেন? এটি ফেরানো যাবে না।")}</p>
            <Button variant="destructive" onClick={remove}>{t("Yes, delete", "হ্যাঁ, মুছুন")}</Button>
            <Button variant="ghost" onClick={() => setConfirming(false)}>{t("Keep my data", "থাক, মুছবেন না")}</Button>
          </div>
        ) : (
          <Button variant="outline" onClick={() => { setMessage(null); setConfirming(true); }}>
            {t("Delete my data", "আমার তথ্য মুছুন")}
          </Button>
        )}
        <p role="status" className="text-muted-foreground">
          {message === "deleted" && t("Your data has been deleted.", "আপনার তথ্য মুছে ফেলা হয়েছে।")}
          {message === "failed" && t("That didn't work. Please try again.", "কাজটি হয়নি। আবার চেষ্টা করুন।")}
        </p>
      </section>

      <ul className="flex flex-wrap gap-x-4">
        {([["/about", "About", "পরিচিতি"], ["/privacy", "Privacy", "গোপনীয়তা"], ["/disclaimer", "Disclaimer", "ঘোষণা"]] as const).map(([href, en, bn]) => (
          <li key={href}>
            <Link href={href} className="inline-flex min-h-12 min-w-12 items-center justify-center underline underline-offset-4">{t(en, bn)}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
