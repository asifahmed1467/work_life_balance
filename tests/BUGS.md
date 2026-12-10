# Unwind bug log (QA)

Browser testing stopped at about 12:22 on 2026-12-10 (user's rule: no browser automation). Everything
since then comes from reading the code, unit tests and the production build. Nothing below marked
"not seen on screen" has been looked at in a browser.

## Open

| # | Severity | Owner | Bug |
|---|----------|-------|-----|
| 10 | Low | Lead (`public/sw.js`), known limitation | Offline, moving between pages cannot fetch the route data, so Next reloads the whole page and any playing sound stops. |

## Fixed

| # | Owner | Bug | Verification (no browser unless stated) |
|---|-------|-----|------------------------------------------|
| 1 | Sky Artist (DayNightBackground) | Helper text on the `/sleep` sunset gradient bottom stop was 3.44:1. | Stop is now `#6a3850`, 4.84:1. |
| 2 | Lead (globals.css) | Day theme selected state was 1.91:1, fill colour only. | 2px `--ring` outline on `[aria-pressed]`. Volume slider and week chart now use `--ring` by day. |
| 3 | Landing Builder (`app/page.tsx`) | Footer links were under 48px. | `min-h-12 min-w-12`. |
| 4 | Lead (AppShell) | By day, `/sleep` had light-theme nav and settings button over the dark wind-down. | Code applies `.dark` for `/` and `/sleep`. Not seen on screen. |
| 12 | Lead (sw.js) | Offline sounds would not play: the lazy howler chunk was never cached. | Page posts loaded files to the worker, again on `controllerchange`. Unit tested; offline playback not seen on screen. |
| 13 | Lead (sw.js) | Cache name never changed (replaced audio never reached users, old chunks piled up). | `sw.js?v=<build id>`; id confirmed inlined in the production build. Unit tested. |
| 14 | Lead (sw.js) | Several pages, including `/balance` and `/onboarding`, were not precached and showed Home offline. | Added to `PAGES`; unsaved pages now redirect to `/`. Unit tested. |
| 15 | Lead (sw.js) | A full cache threw away good responses; a failed precache still installed. | Unit tested. |
| 16 | Lead (globals.css) | Selected buttons showed no keyboard focus change. | `[aria-pressed="true"]:focus-visible` rule. Not seen on screen. |
| 17 | Lead (`ui/progress.tsx`) | Onboarding progress bar had no `aria-valuenow`. | `value` is passed through. |
| 5 | Lead (`lib/guide.ts`) | Low morning moods never raised the `low-mood` tip. | Morning and evening moods both count, once per day. Unit tested. |
| 6 | Lead (`WindDown.tsx`) | "No timer" was overridden on returning to the sound step. | The timer is only suggested if none was ever chosen. |
| 7 | Lead (`audio/store.ts`) | A failed sound left the countdown running. | The failed sound is stopped, which ends the countdown. |
| 8 | Lead (`BreathingOrb.tsx`) | The landing orb announced every breathing phase. | Announcements are off on `/`. |
| 9 | Lead (`BreathingOrb.tsx`) | A small orb could clip its label onto the dark sky. | The label wraps inside the core. Not seen on screen. |
| 11 | Lead (Settings, info pages) | Footer links were narrower than 48px. | `min-w-12`. |

## Test notes (not product bugs)

- `tests/e2e/journeys.spec.ts` has not been run since the later source edits. Selectors were re-checked against the code by reading only.
- `npm test` from Git Bash with a `/c/...` working directory failed every file with "Vitest failed to find the runner". From PowerShell it passes.
- During the earlier browser rounds, Journey A failed twice on mobile because the dev server reloaded while source files were being saved.

## Last checks (after all editing stopped)

`npm run lint`, `npx tsc --noEmit`, `npm test` (119 of 119) and the production build into `.next-check` pass.
Landing first-load JS is 128 kB (budget 150 kB).
