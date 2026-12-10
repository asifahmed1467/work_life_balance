"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/lib/i18n";
import { useIsClient, useLatest } from "./hooks";
import styles from "./ScreenFade.module.css";

/**
 * Full-screen overlay (above the bottom nav) that dims to black over `duration` seconds.
 * Tapping it or pressing Escape calls onCancel. onComplete fires once the screen is black.
 */
export type ScreenFadeProps = {
  active: boolean;
  duration: number;
  onComplete?: () => void;
  onCancel?: () => void;
};

export function ScreenFade(props: ScreenFadeProps) {
  const isClient = useIsClient();
  if (!props.active || !isClient) return null;
  return createPortal(<Overlay {...props} />, document.body);
}

function Overlay({ duration, onComplete, onCancel }: ScreenFadeProps) {
  const t = useT();
  const shade = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const completed = useRef(false);
  // Fixed at mount, so a changed duration continues the fade instead of restarting it from clear.
  const startedAt = useRef(0);
  const complete = useLatest(onComplete);
  const cancel = useLatest(onCancel);

  // Wall-clock based on purpose: a locked phone or hidden tab must still finish,
  // because the page relies on onComplete to stop the sleep audio.
  useEffect(() => {
    if (!startedAt.current) startedAt.current = Date.now();
    const ms = Math.max(0, duration * 1000);
    const end = startedAt.current + ms;
    const elapsed = Math.min(ms, Date.now() - startedAt.current);
    const finish = () => {
      if (completed.current || Date.now() < end) return;
      completed.current = true;
      complete.current?.();
    };
    const timer = window.setTimeout(finish, ms - elapsed);
    document.addEventListener("visibilitychange", finish);
    const fade = shade.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], {
      duration: ms,
      easing: "ease-in-out",
      fill: "forwards",
    });
    if (fade) fade.currentTime = elapsed;
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", finish);
      fade?.cancel();
    };
  }, [duration, complete]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    button.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        cancel.current?.();
      } else if (event.key === "Tab") {
        event.preventDefault();
        button.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.({ preventScroll: true });
    };
  }, [cancel]);

  return (
    <div role="dialog" aria-modal="true" aria-label={t("Screen fading to sleep", "ঘুমের জন্য পর্দা ম্লান হচ্ছে")} className="fixed inset-0 z-50">
      <button
        ref={button}
        type="button"
        aria-label={t("Wake screen", "পর্দা জাগান")}
        onClick={() => cancel.current?.()}
        className="absolute inset-0 size-full touch-manipulation outline-none"
      >
        <span ref={shade} aria-hidden className="absolute inset-0 bg-black opacity-0" />
        <span aria-hidden className={`absolute inset-x-0 bottom-24 px-6 text-sm text-lavender ${styles.hint}`}>
          {t("Tap anywhere to stop", "থামাতে যেকোনো জায়গায় ট্যাপ করুন")}
        </span>
      </button>
    </div>
  );
}
