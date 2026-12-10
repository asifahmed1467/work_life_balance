"use client";

import { useT } from "@/lib/i18n";

export function Placeholder({ title, titleBn }: { title: string; titleBn: string }) {
  const t = useT();
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <h1 className="text-3xl">{t(title, titleBn)}</h1>
      <p className="text-muted-foreground">{t("This page is coming soon. 🌙", "এই পাতাটি শীঘ্রই আসছে। 🌙")}</p>
    </section>
  );
}
