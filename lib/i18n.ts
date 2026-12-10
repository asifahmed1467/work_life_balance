"use client";

import { useCallback, useEffect } from "react";
import { create } from "zustand";

export type Language = "en" | "bn";
const KEY = "unwind-language";

type LanguageState = { language: Language; setLanguage: (l: Language) => void };

export const useLanguage = create<LanguageState>((set) => ({
  language: "en",
  setLanguage: (language) => {
    localStorage.setItem(KEY, language);
    document.documentElement.lang = language;
    set({ language });
  },
}));

/** Restores the saved language after hydration. Call once, in the app shell. */
export function useRestoreLanguage() {
  const setLanguage = useLanguage((s) => s.setLanguage);
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "bn") setLanguage(saved);
  }, [setLanguage]);
}

/** Usage: const t = useT(); t("Help me sleep", "আমাকে ঘুমাতে সাহায্য করুন") */
export function useT() {
  const language = useLanguage((s) => s.language);
  return useCallback(
    (en: string, bn: string) => (language === "bn" ? bn : en),
    [language],
  );
}
