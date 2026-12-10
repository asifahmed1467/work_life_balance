"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, type CSSProperties } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { NightSky } from "@/components/animations/NightSky";
import { preloadAudio, useAudio } from "@/components/audio/store";
import { useT } from "@/lib/i18n";

// framer-motion stays out of the first-load JS; the same-size ring holds its place.
const BreathingOrb = dynamic(
  () => import("@/components/animations/BreathingOrb").then((mod) => mod.BreathingOrb),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden
        className="mx-auto aspect-square w-[min(216px,80vw,var(--orb-cap,30svh))] shrink-0 rounded-full border border-lavender/40"
      />
    ),
  },
);

const INFO_LINKS = [
  { href: "/about", en: "About", bn: "পরিচিতি" },
  { href: "/privacy", en: "Privacy", bn: "গোপনীয়তা" },
  { href: "/disclaimer", en: "Medical disclaimer", bn: "চিকিৎসা ঘোষণা" },
] as const;

const AMBIENT = "rain";

// Plain links styled as buttons: the shared Button would add about 12 kB of JS to this page.
// The slow "breathe" on hover and soft press only run when motion is welcome.
const CTA =
  "flex min-h-12 items-center justify-center rounded-full px-4 text-base font-semibold outline-none transition-[background-color,scale] duration-700 ease-in-out focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98]";

/**
 * Off by default; one tap starts a soft rain, one tap stops every sound.
 * Fixed beside the settings icon so it costs the centred layout no height.
 */
function AmbientToggle() {
  const t = useT();
  const on = useAudio((s) => s.playing.length > 0);
  const play = useAudio((s) => s.play);
  const stopAll = useAudio((s) => s.stopAll);

  // Howler is a separate chunk: fetch it once the page is idle, so it is ready inside the tap (iOS).
  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => void preloadAudio(), { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => void preloadAudio(), 2000);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <button
      type="button"
      aria-pressed={on}
      onPointerEnter={() => void preloadAudio()}
      onFocus={() => void preloadAudio()}
      onClick={() => (on ? stopAll() : play(AMBIENT))}
      className={`fixed top-2 right-16 z-30 flex min-h-12 min-w-12 items-center gap-2 rounded-full px-4 text-sm font-semibold outline-none backdrop-blur transition-colors duration-700 ease-in-out focus-visible:ring-3 focus-visible:ring-ring/50 ${
        on
          ? "bg-secondary text-secondary-foreground"
          : "bg-background/80 text-muted-foreground hover:text-foreground"
      }`}
    >
      {on ? <Volume2 aria-hidden className="size-5" /> : <VolumeX aria-hidden className="size-5" />}
      {t("Soft sound", "মৃদু শব্দ")}
    </button>
  );
}

export default function Home() {
  const t = useT();
  // While any sound plays, the shell's NowPlayingBar adds an 80px spacer and a bar above the nav,
  // so the orb gives up 80px (never below 128px) and short screens use tighter gaps.
  const soundOn = useAudio((s) => s.playing.length > 0);
  const style = soundOn ? ({ "--orb-cap": "max(128px, 30svh - 80px)" } as CSSProperties) : undefined;

  // The landing page is a night scene even in daytime.
  return (
    <div
      style={style}
      className={`dark flex flex-1 flex-col items-center justify-center gap-10 text-center ${
        soundOn ? "[@media(max-height:740px)]:gap-3" : "[@media(max-height:740px)]:gap-5"
      }`}
    >
      <NightSky />
      <AmbientToggle />
      <BreathingOrb size={216} announce={false} />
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
      <footer className="-mt-4 -mb-12 [@media(max-height:740px)]:-mt-3">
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
