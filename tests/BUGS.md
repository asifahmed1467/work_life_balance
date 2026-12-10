# Unwind bug log (Live QA)

Browser testing stopped at about 12:22 on 2026-12-10 (lead's instruction). Items marked
"browser, not re-verified" were seen in a browser and have not been seen on screen since.

## Open

None logged.

## Fixed

| # | Owner | Bug | Verification (12:25, no browser) |
|---|-------|-----|----------------------------------|
| 1 | Sky Artist (DayNightBackground) | Helper text on the `/sleep` sunset gradient bottom stop was 3.44:1. | Fixed. Stop is now `#6a3850`, 4.84:1. |
| 2 | Lead (globals.css) | Day theme selected state was 1.91:1, fill colour only. | Fixed for `[aria-pressed]` controls: 2px `--ring` outline (6.16:1 on card). The `/sleep/sounds` volume slider fill still uses `--primary` and was not changed by this rule. |
| 3 | Landing Builder (`app/page.tsx`) | Footer links were under 48px. | Fixed in code (`min-h-12 min-w-12`). |
| 4 | Lead (AppShell) | By day, `/sleep` had a light-theme bottom nav, now-playing bar and settings button over the dark wind-down. | Reported fixed; code applies `.dark` for `/` and `/sleep`. Browser, not re-verified. |

## Test notes (not product bugs)

- Journey A failed twice on mobile because the page fully reloaded during the test while other agents were saving source files (dev-server reload). It passed on desktop, and B and C passed on both. The specs in `tests/e2e/journeys.spec.ts` have not been re-run since the later source edits (the wind-down screens have since changed, so selectors may need updating).
- Visible browser windows were closed from outside during audit rounds 4 and 5 ("browser has been closed"), so those rounds are incomplete. Round 1 (all pages, mobile and desktop, day and night) completed.

## Last checks (12:25)

`tsc --noEmit`, `npm run lint` and the production build into `.next-check` pass. Vitest: 60 of 60.
