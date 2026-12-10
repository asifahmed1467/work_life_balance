"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BreathingOrb } from "@/components/animations/BreathingOrb";
import { DayNightBackground } from "@/components/animations/DayNightBackground";
import { NightSky } from "@/components/animations/NightSky";
import { PaperBoat } from "@/components/animations/PaperBoat";
import { ScreenFade } from "@/components/animations/ScreenFade";
import { SleepTimer } from "@/components/audio/SleepTimer";
import { SoundMixer } from "@/components/audio/SoundMixer";
import { useAudio } from "@/components/audio/store";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getProfile, markWindDownUsed } from "@/lib/db";
import { useT } from "@/lib/i18n";
import { detectDistress } from "@/lib/safety";
import { HelpCard } from "./HelpCard";
import { StepHeading, useNumber } from "./shared";

type Length = 5 | 10;
type Phase = "start" | "breathe" | "dump" | "sound" | "fade" | "done";

const PLAN: Record<Length, { breatheMinutes: number; fadeSeconds: number; timerMinutes: number }> = {
  5: { breatheMinutes: 2, fadeSeconds: 60, timerMinutes: 15 },
  10: { breatheMinutes: 4, fadeSeconds: 180, timerMinutes: 30 },
};
const STEPS: Phase[] = ["breathe", "dump", "sound", "fade"];
const BIG = "min-h-14 w-full text-base";
const QUIET = "min-h-12 w-full";
const BACK = "min-h-14 px-6 text-base";
const NEXT = "min-h-14 flex-1 text-base";

export function WindDown() {
  const t = useT();
  const num = useNumber();
  const [length, setLength] = useState<Length>(5);
  const [phase, setPhase] = useState<Phase>("start");
  const plan = PLAN[length];
  const profile = useLiveQuery(getProfile);
  // Coming back to the start screen moves focus to its heading; opening the page does not.
  const left = useRef(false);
  const focusOnReturn = useCallback((node: HTMLHeadingElement | null) => {
    if (left.current) node?.focus({ preventScroll: true });
  }, []);

  const start = (minutes: Length) => {
    left.current = true;
    setLength(minutes);
    setPhase("breathe");
    // Remembered for insights and the guide; the routine works even if saving fails.
    markWindDownUsed().catch(() => {});
  };

  const toSound = () => {
    const audio = useAudio.getState();
    if (audio.timerMinutes === null) audio.setTimer(plan.timerMinutes);
    setPhase("sound");
  };

  // With a sleep timer running, it ends the sound. Without one, fade out now that the screen is black.
  const fadeOutSound = () => {
    const audio = useAudio.getState();
    if (audio.endsAt !== null || audio.playing.length === 0) return;
    audio.setTimer(0.25); // 15 seconds, all of it fading
    useAudio.setState({ timerMinutes: null }); // keep their "No timer" choice for next time
  };

  useEffect(() => {
    if (phase !== "breathe") return;
    const id = window.setTimeout(() => setPhase("dump"), plan.breatheMinutes * 60_000);
    return () => window.clearTimeout(id);
  }, [phase, plan.breatheMinutes]);

  const stepNumber = STEPS.indexOf(phase) + 1;

  return (
    <div className="dark flex flex-1 flex-col gap-5 text-foreground">
      <DayNightBackground bedtime={profile?.targetBedtime ?? "23:00"} className="fixed! inset-0 -z-10 min-h-dvh">
        <NightSky className="bg-none!" />
      </DayNightBackground>

      {stepNumber > 0 && (
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm text-muted-foreground">
            {t(`Step ${stepNumber} of 4`, `ধাপ ${num(stepNumber)} / ${num(4)}`)}
          </p>
          <div aria-hidden className="flex w-40 gap-1.5">
            {STEPS.map((step, i) => (
              <span key={step} className={`h-1.5 flex-1 rounded-full ${i < stepNumber ? "bg-primary" : "bg-secondary"}`} />
            ))}
          </div>
        </div>
      )}

      {phase === "start" && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <h1 ref={focusOnReturn} tabIndex={-1} className="text-3xl outline-none">
            {t("Let's slow down", "চলুন একটু ধীর হই")}
          </h1>
          <p className="text-muted-foreground">
            {t("Breathe, set your worries down, drift off.", "শ্বাস নিন, চিন্তা নামিয়ে রাখুন, ঘুমে ভেসে যান।")}
          </p>
          <Button className={BIG} onClick={() => start(5)}>
            {t("Start · 5 minutes", "শুরু করি · ৫ মিনিট")}
          </Button>
          <Button variant="secondary" className={BIG} onClick={() => start(10)}>
            {t("Start · 10 minutes", "শুরু করি · ১০ মিনিট")}
          </Button>
          <div className="mt-4 flex gap-6 text-sm font-semibold text-muted-foreground">
            <Link href="/sleep/sounds" className="flex min-h-12 items-center underline underline-offset-4">
              {t("Just sounds", "শুধু শব্দ")}
            </Link>
            <Link href="/sleep/schedule" className="flex min-h-12 items-center underline underline-offset-4">
              {t("Sleep schedule", "ঘুমের সময়সূচি")}
            </Link>
          </div>
        </div>
      )}

      {phase === "breathe" && (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <StepHeading>{t("Breathe with the circle", "বৃত্তের সাথে শ্বাস নিন")}</StepHeading>
          <BreathingOrb inhale={4} hold={7} exhale={8} />
          <p className="text-sm text-muted-foreground">
            {t(
              `In for 4, hold for 7, out for 8, for about ${plan.breatheMinutes} minutes. If that feels long, breathe at your own pace.`,
              `৪ গুনে নিন, ৭ গুনে ধরুন, ৮ গুনে ছাড়ুন, প্রায় ${num(plan.breatheMinutes)} মিনিট। বেশি লম্বা লাগলে নিজের মতো করে নিন।`,
            )}
          </p>
          <div className="flex w-full gap-3">
            <Button variant="ghost" className={BACK} onClick={() => setPhase("start")}>
              {t("Back", "পিছনে")}
            </Button>
            <Button variant="secondary" className={NEXT} onClick={() => setPhase("dump")}>
              {t("Next", "পরের ধাপ")}
            </Button>
          </div>
        </div>
      )}

      {phase === "dump" && <BrainDump onBack={() => setPhase("breathe")} onDone={toSound} />}

      {phase === "sound" && (
        <>
          <StepHeading>{t("Choose a sound", "একটা শব্দ বেছে নিন")}</StepHeading>
          <SoundMixer />
          <SleepTimer />
          <p className="text-center text-sm text-muted-foreground">
            {t("Sound is optional. It fades out when the timer ends, or with no timer, once the screen is dark.", "শব্দ না চালালেও চলবে। টাইমার শেষ হলে, আর টাইমার না থাকলে পর্দা অন্ধকার হলে শব্দ আস্তে আস্তে মিলিয়ে যাবে।")}
          </p>
          <div className="flex gap-3">
            <Button variant="ghost" className={BACK} onClick={() => setPhase("dump")}>
              {t("Back", "পিছনে")}
            </Button>
            <Button className={NEXT} onClick={() => setPhase("fade")}>
              {t("Dim the screen", "পর্দা ম্লান করুন")}
            </Button>
          </div>
          <Button variant="ghost" className={QUIET} onClick={() => setPhase("done")}>
            {t("Skip the dimming", "ম্লান না করেই শেষ করুন")}
          </Button>
        </>
      )}

      {(phase === "fade" || phase === "done") && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <span aria-hidden className="text-5xl">🌙</span>
          <StepHeading>{t("Sweet dreams", "শুভ রাত্রি")}</StepHeading>
          <p className="text-muted-foreground">
            {t("Put the phone down. You've done enough today.", "ফোনটা রেখে দিন। আজকের জন্য যথেষ্ট করেছেন।")}
          </p>
          <Button variant="secondary" className={QUIET} onClick={() => setPhase("sound")}>
            {t("Back to sounds", "শব্দে ফিরে যান")}
          </Button>
          <Button variant="ghost" className={QUIET} onClick={() => setPhase("start")}>
            {t("Back to the start", "শুরুতে ফিরে যান")}
          </Button>
        </div>
      )}

      <ScreenFade
        active={phase === "fade"}
        duration={plan.fadeSeconds}
        onComplete={fadeOutSound}
        onCancel={() => setPhase("done")}
      />
    </div>
  );
}

/** The text lives only in this component's state. It is never stored or sent. */
function BrainDump({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const t = useT();
  const [text, setText] = useState("");
  const [view, setView] = useState<"write" | "boat" | "help">("write");

  // Every way out of the writing box checks for crisis language first.
  const leave = (to: "release" | "skip" | "back") => {
    if (detectDistress(text)) setView("help");
    else if (to === "back") onBack();
    else if (to === "release" && text.trim()) setView("boat");
    else onDone();
  };

  if (view === "help") {
    return (
      <div className="flex flex-col gap-4">
        <StepHeading key="help">{t("That sounds really hard", "শুনে মনে হচ্ছে খুব কষ্টে আছেন")}</StepHeading>
        <HelpCard />
        <div className="flex gap-3">
          <Button variant="ghost" className={BACK} onClick={() => setView("write")}>
            {t("Back", "পিছনে")}
          </Button>
          <Button variant="secondary" className={`${NEXT} h-auto whitespace-normal`} onClick={onDone}>
            {t("Continue winding down", "ঘুমের প্রস্তুতি চালিয়ে যান")}
          </Button>
        </div>
      </div>
    );
  }

  if (view === "boat") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-4">
        <StepHeading key="boat">{t("Letting it float away", "ভেসে যেতে দিন")}</StepHeading>
        <PaperBoat text={text.trim()} onDone={onDone} />
        <div className="flex gap-3">
          <Button variant="ghost" className={BACK} onClick={() => setView("write")}>
            {t("Back", "পিছনে")}
          </Button>
          <Button variant="secondary" className={NEXT} onClick={onDone}>
            {t("Next", "পরের ধাপ")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col justify-center gap-4">
      <StepHeading key="write">{t("What's on your mind?", "মাথায় কী ঘুরছে?")}</StepHeading>
      <p id="dump-note" className="text-center text-sm text-muted-foreground">
        {t(
          "Write tomorrow's worries here, then put them away. Nothing is saved.",
          "কালকের চিন্তাগুলো এখানে লিখে সরিয়ে রাখুন। কিছুই সেভ করা হয় না।",
        )}
      </p>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label={t("Your worries", "আপনার চিন্তা")}
        aria-describedby="dump-note"
        autoComplete="off"
        spellCheck={false} // some browsers send spell-checked text to a server
        rows={5}
        className="min-h-36 bg-card text-base md:text-base"
      />
      <Button className={BIG} disabled={!text.trim()} onClick={() => leave("release")}>
        {t("Put it away", "সরিয়ে রাখি")}
      </Button>
      <div className="flex gap-3">
        <Button variant="ghost" className={BACK} onClick={() => leave("back")}>
          {t("Back", "পিছনে")}
        </Button>
        <Button variant="secondary" className={NEXT} onClick={() => leave("skip")}>
          {t("Skip", "এড়িয়ে যান")}
        </Button>
      </div>
    </div>
  );
}
