"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { countdown } from "@/lib/balance";
import { playChime, unlockChime } from "@/lib/chime";
import { BREAK_MINUTES, FOCUS_KEY, focusPrefs } from "@/lib/focus";
import { useLanguage, useT } from "@/lib/i18n";
import { askNotificationPermission, notificationPermission, type Permission } from "@/lib/notify";
import { usePref, writePref } from "@/lib/preferences";
import { Choice, useMounted, useNumber } from "../shared";
import { useFocusTimer } from "./focus-store";

const FOCUS_OPTIONS = [15, 25, 45];
const BREAKS = [
  ["Rest your eyes: look about 20 feet away for 20 seconds.", "চোখ বিশ্রাম দিন: প্রায় ২০ ফুট দূরে ২০ সেকেন্ড তাকান।"],
  ["Stand up and stretch your neck and shoulders.", "উঠে দাঁড়ান, ঘাড় আর কাঁধ টানটান করুন।"],
  ["Take a short walk and have some water.", "একটু হেঁটে আসুন, পানি খান।"],
] as const;

export function FocusTimer() {
  const t = useT();
  const num = useNumber();
  const language = useLanguage((s) => s.language);
  const { mode, focusMinutes, endsAt, leftMs, rounds, timeUp } = useFocusTimer();
  const prefs = focusPrefs(usePref(FOCUS_KEY));
  const [now, setNow] = useState(() => Date.now());
  const primary = useRef<HTMLButtonElement>(null);

  // Display only: BackgroundTasks finishes the session, on this page or any other.
  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [endsAt]);

  const length = (mode === "focus" ? focusMinutes : BREAK_MINUTES) * 60_000;
  const left = endsAt !== null ? Math.max(0, Math.min(length, endsAt - now)) : (leftMs ?? length);
  const filled = timeUp ? 1 : 1 - left / length;
  const running = endsAt !== null;
  const suggestion = BREAKS[Math.max(0, rounds - 1) % BREAKS.length];

  const start = () => {
    if (prefs.chime) unlockChime();
    const from = Date.now();
    setNow(from);
    useFocusTimer.setState({ endsAt: from + left, leftMs: null, timeUp: null });
  };

  const reset = () => {
    primary.current?.focus(); // the Reset button is about to disappear
    useFocusTimer.setState({ mode: "focus", endsAt: null, leftMs: null, timeUp: null });
  };

  return (
    <section aria-labelledby="focus-title" className="flex flex-col items-center gap-3 rounded-3xl bg-card p-5 ring-1 ring-border">
      <h2 id="focus-title" className="text-xl">{t("Focus timer", "ফোকাস টাইমার")}</h2>

      {/* A glass that fills as the time passes. */}
      <svg aria-hidden viewBox="0 0 100 120" width="96" height="115">
        <clipPath id="glass">
          <path d="M14 6 H86 L76 112 H24 Z" />
        </clipPath>
        <rect
          x="0"
          y="6"
          width="100"
          height="106"
          fill="var(--series-1)"
          opacity="0.7"
          clipPath="url(#glass)"
          style={{ transform: `translateY(${(1 - filled) * 106}px)`, transition: "transform 1s ease-in-out" }}
          className="motion-reduce:transition-none!"
        />
        <path d="M14 6 H86 L76 112 H24 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      </svg>

      {!timeUp && <p className="font-heading text-4xl tabular-nums">{countdown(left, language)}</p>}
      <div role="status" className="flex flex-col items-center gap-1 text-center">
        {timeUp && <p className="font-heading text-4xl">{t("Time is up", "সময় শেষ")}</p>}
        <p>
          {timeUp === "break"
            ? t("Your break is over. Begin again whenever you're ready.", "বিরতি শেষ। প্রস্তুত হলে আবার শুরু করুন।")
            : mode === "break"
              ? t(`Break time. ${suggestion[0]}`, `বিরতি নিন। ${suggestion[1]}`)
              : running
                ? t("One thing at a time.", "একবারে একটাই কাজ।")
                : t("Pick a length and begin when you're ready.", "সময় বেছে নিন, প্রস্তুত হলে শুরু করুন।")}
        </p>
      </div>

      {mode === "focus" && !running && leftMs === null && (
        <div className="flex w-full gap-2">
          {FOCUS_OPTIONS.map((minutes) => (
            <Choice
              key={minutes}
              selected={focusMinutes === minutes}
              onClick={() => useFocusTimer.setState({ focusMinutes: minutes, timeUp: null })}
              className="flex-1 px-2!"
            >
              {t(`${minutes} min`, `${num(minutes)} মিনিট`)}
            </Choice>
          ))}
        </div>
      )}

      <div className="flex w-full gap-3">
        <Button
          ref={primary}
          className="h-auto min-h-14 flex-1 shrink text-base whitespace-normal"
          onClick={running ? () => useFocusTimer.setState({ leftMs: left, endsAt: null }) : start}
        >
          {running
            ? t("Pause", "থামান")
            : leftMs !== null
              ? t("Resume", "আবার চালু")
              : mode === "break"
                ? t("Start 5-minute break", "৫ মিনিটের বিরতি শুরু")
                : t("Start focusing", "ফোকাস শুরু")}
        </Button>
        {(running || leftMs !== null || mode === "break" || timeUp) && (
          <Button variant="ghost" className="min-h-14 px-6 text-base" onClick={reset}>
            {t("Reset", "রিসেট")}
          </Button>
        )}
      </div>

      <FocusAlerts />
    </section>
  );
}

/** Optional chime and notification at the end of a session. Both start off. */
function FocusAlerts() {
  const t = useT();
  const mounted = useMounted();
  const prefs = focusPrefs(usePref(FOCUS_KEY));
  const [asked, setAsked] = useState<Permission | null>(null);
  const permission = asked ?? (mounted ? notificationPermission() : "default");

  const save = (patch: Partial<typeof prefs>) => writePref(FOCUS_KEY, JSON.stringify({ ...prefs, ...patch }));

  const setChime = (on: boolean) => {
    save({ chime: on });
    if (on) void playChime(); // a preview, so they know what to expect
  };

  const setNotify = async (on: boolean) => {
    if (!on) return save({ notify: false });
    const result = await askNotificationPermission();
    setAsked(result);
    save({ notify: result === "granted" });
  };

  let note = "";
  if (permission === "unsupported") {
    note = t(
      "This browser can't show notifications here. On iPhone or iPad, add Unwind to your Home Screen first.",
      "এই ব্রাউজারে এখানে নোটিফিকেশন দেখানো যায় না। iPhone বা iPad-এ আগে Unwind হোম স্ক্রিনে যোগ করুন।",
    );
  } else if (permission === "denied") {
    note = t(
      "Notifications are blocked. You can allow them in your browser settings.",
      "নোটিফিকেশন বন্ধ করা আছে। ব্রাউজারের সেটিংস থেকে অনুমতি দিতে পারেন।",
    );
  } else if (prefs.notify) {
    note = t("Notifications work only while Unwind is open.", "Unwind খোলা থাকলেই কেবল নোটিফিকেশন আসবে।");
  }

  const row = "flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 text-base";

  return (
    <div className="flex w-full flex-col border-t border-border pt-2">
      <label className={row}>
        {t("Soft chime when time is up", "সময় শেষে হালকা ঘণ্টাধ্বনি")}
        <Switch checked={prefs.chime} onCheckedChange={setChime} />
      </label>
      <label className={row}>
        {t("Notification when time is up", "সময় শেষে নোটিফিকেশন")}
        <Switch
          checked={prefs.notify && permission === "granted"}
          disabled={permission === "unsupported"}
          onCheckedChange={(on) => void setNotify(on)}
        />
      </label>
      <p role="status" className="text-sm text-muted-foreground">{note}</p>
    </div>
  );
}
