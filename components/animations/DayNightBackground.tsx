"use client";

import { useEffect, useState } from "react";
import { usePageHidden } from "./hooks";

/** Gradient that moves from sunset to night as bedtime ("HH:MM") approaches. */
export type DayNightBackgroundProps = { bedtime?: string; className?: string; children?: React.ReactNode };

const RUN_UP = 180; // minutes before bedtime when sunset starts turning into night
const AFTER = 8 * 60; // minutes after bedtime that stay fully night

/** 0 is sunset, 1 is night. */
function nightness(bedtime: string, now: Date) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(bedtime);
  if (!match) return 1;
  const target = Number(match[1]) * 60 + Number(match[2]);
  const until = (target - (now.getHours() * 60 + now.getMinutes()) + 1440) % 1440;
  if (until === 0 || until >= 1440 - AFTER) return 1;
  return until >= RUN_UP ? 0 : 1 - until / RUN_UP;
}

export function DayNightBackground({ bedtime = "23:00", className, children }: DayNightBackgroundProps) {
  const hidden = usePageHidden();
  // Starts at night, so a late visitor never sees a brighter first frame.
  const [night, setNight] = useState(1);

  useEffect(() => {
    if (hidden) return;
    const update = () => setNight(nightness(bedtime, new Date()));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [bedtime, hidden]);

  return (
    // "dark" keeps text light on both gradients, whatever the page theme is.
    <div className={`dark relative isolate ${className ?? ""}`}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
        style={{ background: "linear-gradient(180deg, #1e2a5a 0%, #51376b 55%, #6a3850 100%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] transition-opacity duration-[6000ms] ease-in-out"
        style={{ background: "linear-gradient(180deg, #0b1026 0%, #131c42 60%, #1e2a5a 100%)", opacity: night }}
      />
      {children}
    </div>
  );
}
