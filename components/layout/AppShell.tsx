"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { BookOpen, House, Menu, MessageCircle, Moon, Settings } from "lucide-react";
import { NowPlayingBar } from "@/components/audio/NowPlayingBar";
import { preloadAudio } from "@/components/audio/store";
import { BackgroundTasks } from "@/components/features/BackgroundTasks";
import { useRestoreLanguage, useT } from "@/lib/i18n";
import { isNight, THEME_KEY, type ThemeChoice } from "@/lib/theme";

const NAV = [
  { href: "/", icon: House, en: "Home", bn: "হোম" },
  { href: "/sleep", icon: Moon, en: "Sleep", bn: "ঘুম" },
  { href: "/journal", icon: BookOpen, en: "Journal", bn: "ডায়েরি" },
  { href: "/guide", icon: MessageCircle, en: "Guide", bn: "গাইড" },
  { href: "/more", icon: Menu, en: "More", bn: "আরও" },
] as const;

function useAutoTheme() {
  useEffect(() => {
    const apply = () => {
      const choice = (localStorage.getItem(THEME_KEY) ?? "auto") as ThemeChoice;
      document.documentElement.classList.toggle("dark", isNight(choice));
    };
    apply();
    const id = window.setInterval(apply, 60_000);
    window.addEventListener("storage", apply);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("storage", apply);
    };
  }, []);
}

function useServiceWorker() {
  useEffect(() => {
    // Not in development: cached files would hide live edits.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD_ID}`).catch(() => {});
    const cacheLoaded = async () => {
      const { active } = await navigator.serviceWorker.ready;
      await preloadAudio(); // so the sound player is available offline
      active?.postMessage({ cache: performance.getEntriesByType("resource").map((e) => e.name) });
    };
    cacheLoaded();
    // After a redeploy the first message reaches the old worker, so send it again to the new one.
    navigator.serviceWorker.addEventListener("controllerchange", cacheLoaded);
    return () => navigator.serviceWorker.removeEventListener("controllerchange", cacheLoaded);
  }, []);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const t = useT();
  useAutoTheme();
  useRestoreLanguage();
  useServiceWorker();
  // Home and the wind-down are night scenes at any hour, so the nav and settings icon match them.
  const nightScene = pathname === "/" || pathname === "/sleep";

  return (
    <div className={nightScene ? "dark contents" : "contents"}>
      <Link
        href="/profile"
        aria-label={t("Settings", "সেটিংস")}
        className="fixed top-2 right-2 z-30 flex size-12 items-center justify-center rounded-full bg-background/80 text-muted-foreground backdrop-blur hover:text-foreground"
      >
        <Settings aria-hidden className="size-6" />
      </Link>
      <main className="relative mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pt-14 pb-28">
        {children}
        <NowPlayingBar />
        <BackgroundTasks />
      </main>
      <nav
        aria-label={t("Main", "প্রধান")}
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        <ul className="mx-auto flex max-w-xl">
          {NAV.map(({ href, icon: Icon, en, bn }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : pathname.startsWith(href) || (href === "/more" && /^\/(balance|nutrition|challenges|learn|profile|about|privacy|disclaimer)/.test(pathname));
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors ${
                    active ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  <span className={`rounded-full px-4 py-1 ${active ? "bg-accent text-accent-foreground" : ""}`}>
                    <Icon aria-hidden className="size-5" />
                  </span>
                  {t(en, bn)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
