"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage, useT } from "@/lib/i18n";
import { askNotificationPermission, notificationPermission, type Permission } from "@/lib/notify";
import { usePref, writePref } from "@/lib/preferences";
import { REMINDER_KEY, REMINDER_LAST_KEY, reminderIcs, reminderSince } from "@/lib/reminders";
import { displayTime } from "@/lib/sleep-math";
import { useMounted } from "./shared";

const BUTTON = "h-auto min-h-14 w-full text-base whitespace-normal";

function downloadIcs(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "unwind-bedtime.ics";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** In-page notification while Unwind is open, and a calendar file for everything else. */
export function BedtimeReminder({ bedtime }: { bedtime?: string }) {
  const t = useT();
  const language = useLanguage((s) => s.language);
  const mounted = useMounted();
  const on = reminderSince(usePref(REMINDER_KEY)) !== null;
  const [asked, setAsked] = useState<Permission | null>(null);

  if (!mounted) return null;
  const permission = asked ?? notificationPermission();
  const time = bedtime ? displayTime(bedtime, language) : "";

  const turnOn = async () => {
    const result = await askNotificationPermission();
    setAsked(result);
    if (result === "granted") writePref(REMINDER_KEY, JSON.stringify({ since: Date.now() }));
  };

  const turnOff = () => {
    writePref(REMINDER_KEY, null);
    writePref(REMINDER_LAST_KEY, null);
  };

  const addToCalendar = () => {
    const text = reminderIcs({
      bedtime: bedtime ?? "",
      title: t("Time to wind down 🌙", "ঘুমের প্রস্তুতির সময় 🌙"),
      description: t(
        "A gentle reminder from Unwind to put the day down and get ready for sleep.",
        "দিনের কাজ রেখে ঘুমের প্রস্তুতি নেওয়ার জন্য Unwind-এর একটি কোমল স্মরণিকা।",
      ),
    });
    if (text) downloadIcs(text);
  };

  let status = "";
  if (permission === "unsupported") {
    status = t(
      "This browser can't show notifications here (on iPhone or iPad, Unwind must be added to the Home Screen first). The calendar reminder below works instead.",
      "এই ব্রাউজারে এখানে নোটিফিকেশন দেখানো যায় না (iPhone বা iPad-এ আগে Unwind হোম স্ক্রিনে যোগ করতে হয়)। তার বদলে নিচের ক্যালেন্ডার রিমাইন্ডার ব্যবহার করুন।",
    );
  } else if (permission === "denied") {
    status = t(
      "Notifications are blocked for this site. The calendar reminder below works instead.",
      "এই সাইটের নোটিফিকেশন বন্ধ করা আছে। তার বদলে নিচের ক্যালেন্ডার রিমাইন্ডার ব্যবহার করুন।",
    );
  } else if (on && permission === "granted" && bedtime) {
    status = t(`Reminder on for ${time}, while Unwind is open.`, `${time}-এ রিমাইন্ডার চালু আছে, Unwind খোলা থাকলে।`);
  } else if (asked === "default") {
    status = t("No permission was given, so the reminder is off.", "অনুমতি দেওয়া হয়নি, তাই রিমাইন্ডার বন্ধ আছে।");
  }

  return (
    <section aria-labelledby="reminder-title" className="flex flex-col gap-3 rounded-3xl bg-card p-5 text-card-foreground ring-1 ring-border">
      <h2 id="reminder-title" className="text-xl">{t("Bedtime reminder", "ঘুমের রিমাইন্ডার")}</h2>
      {!bedtime && (
        <p>{t("Tap a bedtime above first, then set a reminder.", "আগে উপরে ঘুমাতে যাওয়ার একটা সময় বেছে নিন, তারপর রিমাইন্ডার দিন।")}</p>
      )}

      {on ? (
        <Button variant="secondary" className={BUTTON} onClick={turnOff}>
          {t("Turn the reminder off", "রিমাইন্ডার বন্ধ করুন")}
        </Button>
      ) : (
        permission !== "unsupported" && (
          <Button className={BUTTON} disabled={!bedtime} onClick={() => void turnOn()}>
            {t("Remind me at bedtime", "ঘুমের সময় মনে করিয়ে দিন")}
          </Button>
        )
      )}
      <p role="status" className="text-sm font-semibold">{status}</p>
      <p className="text-sm text-muted-foreground">
        {t(
          "A notification from this page only arrives while Unwind is open, and a phone may pause it in the background.",
          "এই পাতার নোটিফিকেশন শুধু Unwind খোলা থাকলে আসে, আর ফোন পেছনে থাকা অ্যাপকে থামিয়ে দিতে পারে।",
        )}
      </p>

      <Button variant="outline" className={BUTTON} disabled={!bedtime} onClick={addToCalendar}>
        {t("Add a daily calendar reminder (.ics)", "রোজকার ক্যালেন্ডার রিমাইন্ডার যোগ করুন (.ics)")}
      </Button>
      <p className="text-sm text-muted-foreground">
        {t(
          "The reliable choice: your calendar reminds you even when Unwind is closed. Open the downloaded file to add it. If you change your bedtime or want it gone, edit or delete it in your calendar.",
          "সবচেয়ে ভরসার উপায়: Unwind বন্ধ থাকলেও ক্যালেন্ডার মনে করিয়ে দেবে। ডাউনলোড করা ফাইলটি খুলে যোগ করুন। সময় বদলাতে বা সরাতে চাইলে ক্যালেন্ডার অ্যাপেই করুন।",
        )}
      </p>
    </section>
  );
}
