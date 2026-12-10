"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { NightSky } from "@/components/animations/NightSky";
import { useT } from "@/lib/i18n";

// framer-motion stays out of the first-load JS; the same-size ring holds its place.
const BreathingOrb = dynamic(
  () => import("@/components/animations/BreathingOrb").then((mod) => mod.BreathingOrb),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden
        className="mx-auto aspect-square w-[min(216px,80vw,30svh)] shrink-0 rounded-full border border-lavender/40"
      />
    ),
  },
);

const INFO_LINKS = [
  { href: "/about", en: "About", bn: "পরিচিতি" },
  { href: "/privacy", en: "Privacy", bn: "গোপনীয়তা" },
  { href: "/disclaimer", en: "Medical disclaimer", bn: "চিকিৎসা ঘোষণা" },
] as const;

// Plain links styled as buttons: the shared Button would add about 12 kB of JS to this page.
const CTA =
  "flex min-h-12 items-center justify-center rounded-full px-4 text-base font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px";

export default function Home() {
  const t = useT();

  // The landing page is a night scene even in daytime.
  return (
    <div className="dark flex flex-1 flex-col items-center justify-center gap-10 text-center [@media(max-height:700px)]:gap-5">
      <NightSky />
      <BreathingOrb size={216} />
      <h1 className="max-w-md text-3xl leading-snug text-balance sm:text-4xl sm:leading-snug">
        {t(
          "You've done enough today. Let's slow down together.",
          "আজ অনেক করেছেন। আসুন, একসাথে একটু ধীর হই।",
        )}
      </h1>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Link href="/sleep" className={`${CTA} bg-primary text-primary-foreground hover:bg-primary/80`}>
          {t("Help me sleep", "ঘুমাতে সাহায্য করুন")}
        </Link>
        <Link href="/onboarding" className={`${CTA} bg-secondary text-secondary-foreground hover:bg-secondary/80`}>
          {t("Plan a better day", "একটি ভালো দিনের পরিকল্পনা করুন")}
        </Link>
      </div>
      <footer className="-mt-4 -mb-12 [@media(max-height:700px)]:-mt-3">
        <ul className="flex flex-wrap justify-center gap-x-5 text-xs text-muted-foreground">
          {INFO_LINKS.map(({ href, en, bn }) => (
            <li key={href}>
              <Link
                href={href}
                className="inline-flex min-h-12 min-w-12 justify-center items-center underline-offset-4 hover:text-foreground hover:underline"
              >
                {t(en, bn)}
              </Link>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}
