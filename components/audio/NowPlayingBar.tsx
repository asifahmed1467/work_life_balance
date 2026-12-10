"use client";

/** Floating "sound is playing / stop" bar above the bottom nav. Mounted once, in the app shell. */
import Link from "next/link";
import { Square } from "lucide-react";
import { useT } from "@/lib/i18n";
import { SOUNDS, useAudio } from "./store";

export function NowPlayingBar() {
  const t = useT();
  const playing = useAudio((s) => s.playing);
  const stopAll = useAudio((s) => s.stopAll);

  if (playing.length === 0) return null;
  const names = SOUNDS.filter((s) => playing.includes(s.id)).map((s) => t(s.en, s.bn)).join(", ");

  return (
    <>
      <div aria-hidden className="h-20 shrink-0" />
      <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 mx-auto max-w-xl px-4">
        <div className="flex items-center gap-2 rounded-full bg-card py-1 pr-1 pl-4 text-card-foreground shadow-lg ring-1 ring-border">
          <Link href="/sleep/sounds" className="flex min-h-12 min-w-0 flex-1 items-center text-sm">
            <span className="truncate">🎵 {names}</span>
          </Link>
          <button
            type="button"
            onClick={stopAll}
            className="flex min-h-12 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-semibold text-secondary-foreground"
          >
            <Square aria-hidden className="size-4" />
            {t("Stop sound", "শব্দ বন্ধ করুন")}
          </button>
        </div>
      </div>
    </>
  );
}
