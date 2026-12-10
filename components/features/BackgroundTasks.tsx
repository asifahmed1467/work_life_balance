"use client";

/** App-wide timers (bedtime reminder, focus timer). Mounted once by the app shell; renders nothing. */
import { useEffect } from "react";
import { playChime } from "@/lib/chime";
import { finishSession, FOCUS_KEY, focusPrefs, type FocusMode } from "@/lib/focus";
import { useLanguage } from "@/lib/i18n";
import { notify } from "@/lib/notify";
import { readPref, usePref, writePref } from "@/lib/preferences";
import { dueReminder, REMINDER_KEY, REMINDER_LAST_KEY, reminderSince } from "@/lib/reminders";
import { displayTime } from "@/lib/sleep-math";
import { useFocusTimer } from "./balance/focus-store";

const say = (en: string, bn: string) => (useLanguage.getState().language === "bn" ? bn : en);

function announceFocusEnd(ended: FocusMode) {
  const prefs = focusPrefs(readPref(FOCUS_KEY));
  if (prefs.chime) void playChime();
  if (!prefs.notify) return;
  void notify(
    say("Time is up", "সময় শেষ"),
    ended === "focus"
      ? say("Nice work. A short break is ready for you.", "দারুণ। এবার একটু বিরতি নিন।")
      : say("Your break is over. Begin again when you're ready.", "বিরতি শেষ। প্রস্তুত হলে আবার শুরু করুন।"),
    "unwind-focus",
  );
}

function useFocusCompletion() {
  const endsAt = useFocusTimer((s) => s.endsAt);
  useEffect(() => {
    if (endsAt === null) return;
    const check = () => {
      const next = finishSession(useFocusTimer.getState(), Date.now());
      if (!next) return;
      useFocusTimer.setState(next);
      announceFocusEnd(next.timeUp!);
    };
    // The one-off timeout is on time even in a background tab; the interval covers a sleeping device.
    const timeout = window.setTimeout(check, Math.max(0, endsAt - Date.now()));
    const interval = window.setInterval(check, 1000);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", check);
    };
  }, [endsAt]);
}

async function checkBedtime() {
  // Loaded only when a reminder is on, to keep the database out of every page's first load.
  const { getProfile } = await import("@/lib/db");
  const profile = await getProfile();
  // Read after the wait: the reminder may have been turned off or deleted meanwhile.
  const since = reminderSince(readPref(REMINDER_KEY));
  const bedtime = profile?.targetBedtime;
  if (since === null || !bedtime) return;
  const key = dueReminder(bedtime, new Date(), {
    since: Math.max(since, profile.updatedAt), // a bedtime saved just now does not ring at once
    last: readPref(REMINDER_LAST_KEY),
  });
  if (!key) return;
  writePref(REMINDER_LAST_KEY, key);
  const language = useLanguage.getState().language;
  await notify(
    say("Time to wind down 🌙", "ঘুমের প্রস্তুতির সময় 🌙"),
    say(
      `It's ${displayTime(bedtime, language)}. Your day can end here.`,
      `এখন ${displayTime(bedtime, language)}। আজকের দিনটা এখানেই শেষ হোক।`,
    ),
    "unwind-bedtime",
  );
}

function useBedtimeReminder() {
  const on = reminderSince(usePref(REMINDER_KEY)) !== null;
  useEffect(() => {
    if (!on) return;
    const check = () => void checkBedtime().catch(() => {});
    check();
    const id = window.setInterval(check, 20_000);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, [on]);
}

export function BackgroundTasks() {
  useFocusCompletion();
  useBedtimeReminder();
  return null;
}
