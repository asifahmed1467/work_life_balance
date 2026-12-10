"use client";

import { useT } from "@/lib/i18n";

const LINK = "flex min-h-12 items-center justify-center rounded-2xl px-4 py-2 text-center font-semibold";

/** Crisis support. Only verified numbers belong here; do not add others. */
export function HelpCard() {
  const t = useT();
  return (
    <section
      aria-label={t("Support lines", "সহায়তা নম্বর")}
      className="flex flex-col gap-3 rounded-3xl bg-card p-5 text-card-foreground ring-2 ring-ring"
    >
      <h2 className="text-xl">{t("You don't have to hold this alone", "আপনাকে একা এটা বইতে হবে না")}</h2>
      <p className="text-sm">
        {t(
          "If things feel very heavy right now, talking to a person can help. It's okay to reach out.",
          "এই মুহূর্তে খুব ভারী লাগলে কারও সাথে কথা বলা সাহায্য করতে পারে। সাহায্য চাওয়া একদম ঠিক আছে।",
        )}
      </p>
      <a href="tel:09612119911" className={`${LINK} flex-col bg-primary text-primary-foreground`}>
        <span>{t("Call Kaan Pete Roi: 09612-119911", "কান পেতে রই-এ কল করুন: 09612-119911")}</span>
        <span className="text-xs font-normal">
          {t("Bangladesh · open 3 PM to 3 AM, every day", "বাংলাদেশ · প্রতিদিন বিকাল ৩টা থেকে রাত ৩টা")}
        </span>
      </a>
      <a href="tel:999" className={`${LINK} bg-secondary text-secondary-foreground`}>
        {t("In immediate danger? Call 999", "এখনই বিপদে আছেন? 999-এ কল করুন")}
      </a>
      <a
        href="https://findahelpline.com"
        target="_blank"
        rel="noopener noreferrer"
        className={`${LINK} underline underline-offset-4 ring-1 ring-border`}
      >
        {t("Outside Bangladesh: findahelpline.com", "বাংলাদেশের বাইরে: findahelpline.com")}
      </a>
    </section>
  );
}
