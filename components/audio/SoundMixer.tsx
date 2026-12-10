"use client";

import { useEffect } from "react";
import { Pause, Play } from "lucide-react";
import { RainOnWindow } from "@/components/animations/RainOnWindow";
import { useT } from "@/lib/i18n";
import { preloadAudio, SOUNDS, useAudio } from "./store";

export function SoundMixer() {
  const t = useT();
  const playing = useAudio((s) => s.playing);
  const volumes = useAudio((s) => s.volumes);
  const toggle = useAudio((s) => s.toggle);
  const setVolume = useAudio((s) => s.setVolume);

  useEffect(() => {
    void preloadAudio();
  }, []);

  const raining = playing.includes("rain") || playing.includes("monsoon");

  return (
    // The negative margin cancels the padding, so nothing moves when the rain appears.
    <div className="relative -m-2 overflow-hidden rounded-3xl p-2">
      {raining && <RainOnWindow className="absolute inset-0" />}
      <ul className="relative flex flex-col gap-3">
        {SOUNDS.map((sound) => {
          const on = playing.includes(sound.id);
          const name = t(sound.en, sound.bn);
          return (
            <li key={sound.id} className={`rounded-2xl ${raining ? "bg-card/85" : "bg-card"} p-3 text-card-foreground ring-1 ${on ? "ring-2 ring-primary" : "ring-border"}`}>
              <button
                type="button"
                aria-pressed={on}
                onPointerDown={() => void preloadAudio()}
                onClick={() => toggle(sound.id)}
                className="flex min-h-12 w-full items-center gap-3 text-left text-base font-semibold"
              >
                <span aria-hidden className="text-2xl">{sound.emoji}</span>
                <span className="flex-1">{name}</span>
                <span aria-hidden className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                  {on ? <Pause className="size-5" /> : <Play className="size-5" />}
                </span>
              </button>
              {on && (
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={Math.round(volumes[sound.id] * 100)}
                  onChange={(e) => setVolume(sound.id, Number(e.target.value) / 100)}
                  aria-label={t(`${sound.en} volume`, `${sound.bn}-এর আওয়াজ`)}
                  className="h-12 w-full accent-ring dark:accent-primary"
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
