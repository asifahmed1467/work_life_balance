# 🌙 Project Plan: "Unwind" — A Work-Life Balance & Sleep Recovery Website

> **Working name:** Unwind (other options: *SleepWell*, *Calm Cycle*, *Night Shift Off*, *Ghum* — Bangla for "sleep")
> **Document owner:** Senior Software Engineer / Architect
> **Status:** Draft v1.0 — planning phase
> **Date:** December 2026

---

## 1. Problem Statement

People now spend late nights on social media and short-form video (Reels, Shorts, TikTok). This leads to:

- **Broken sleep cycles**: "revenge bedtime procrastination," blue-light exposure, and dopamine-driven scrolling push bedtime later and later.
- **Lower productivity**: poor sleep leads to brain fog, missed deadlines, and stress at work or study.
- **Poor nutrition habits**: late-night snacking, caffeine dependence, and skipped breakfasts.
- **A poor work-life balance overall**: no clear boundary between work time, screen time, and rest.

Most wellness apps are either too clinical, too complicated, or ironically just another app to scroll.

## 2. Vision & Goal

> **Build a calm, beautiful, easy-to-use website that gently guides people away from late-night scrolling and back to a healthy rhythm of work, rest, and nutrition.**

The website should *feel* like the opposite of social media: slow, soft, quiet, and kind. It uses **calming visuals and animation** to relax the user right away, plus **guidance written in the voice of an experienced psychologist and nutritionist** to build better habits.

### Core goals
1. **Relax the user within 30 seconds** of opening the site (visual + audio calm-down).
2. **Help them sleep on time** (wind-down routines, bedtime nudges).
3. **Build habits** around screen time, sleep, food, and work boundaries.
4. **Be simple enough that a tired person at 1 AM can use it** with zero learning curve.

### Non-goals (v1)
- Not a medical diagnosis tool.
- Not a social network (no feeds, no likes, no infinite scroll, on purpose).
- No native mobile app in v1 (we ship an installable PWA instead).

---

## 3. Target Users (Personas)

| Persona | Description | Pain point | What they need |
|---|---|---|---|
| **Rafi, 21, University student** | Scrolls Reels until 3 AM, misses morning classes | Can't put the phone down | Quick wind-down, a "stop scrolling" nudge, a sleep schedule |
| **Nusrat, 28, Software engineer** | Works late, then "rewards" herself with YouTube | Work bleeds into night, no boundary | Work shutdown ritual, focus timer, bedtime alarm |
| **Karim, 35, Bank officer & parent** | Stressed, poor diet, sleeps 5 hrs | Fatigue, caffeine dependence | Nutrition tips, stress relief, short routines |
| **Ayesha, 17–19, College student** | Exam stress plus late-night phone use | Anxiety, irregular sleep | Calming exercises, study-break timer, gentle tone |

**Primary audience:** ages 16–35, phone-first, often visiting late at night.
**Locale consideration:** Bangladesh/South Asia first, so plan for **English + Bangla (বাংলা)** support.

---

## 4. Design Principles (UX North Star)

1. **Calm over clever.** Every screen should lower heart rate, not raise it.
2. **One action per screen.** A tired brain can't make many decisions.
3. **Dark by default after sunset.** Warm, low-blue-light palette at night.
4. **No infinite scroll, no autoplay, no red notification badges.** We are the antidote to those patterns.
5. **Mobile-first, thumb-friendly.** Big tap targets (min 48px), bottom navigation.
6. **Under 3 taps to any core feature.**
7. **Kind, non-judgmental language.** "Let's try again tonight 🌙," not "You failed your goal."
8. **Accessible to everyone.** WCAG 2.2 AA, reduced-motion support, screen-reader friendly.
9. **Fast.** Loads in under 2 seconds on a 4G connection, since slow sites cause frustration and more scrolling.

---

## 5. Feature Set

Features are prioritized as **P0 (MVP must-have)**, **P1 (v1.1)** and **P2 (future)**.

### 5.1 🌌 Landing / "Calm Entry" Experience — P0
The first impression. It should instantly make the user feel calm.
- Full-screen **animated night sky** (slow-moving stars, drifting clouds, a moon that glows softly).
- A single gentle line of text: *"You've done enough today. Let's slow down together."*
- **A guided breathing circle** right on the landing page (expand = inhale, shrink = exhale).
- Two clear buttons: **"Help me sleep"** and **"Plan a better day."**
- Optional soft ambient sound (off by default, one tap to enable).

### 5.2 😴 Sleep Wind-Down Mode — P0 (Hero Feature)
A guided 5–20 minute routine to transition from screen to sleep.
- **Step 1: Breathing** (4-7-8 or box breathing with an animated guide).
- **Step 2: Body scan / muscle relaxation** (text + optional audio narration).
- **Step 3: Brain dump**: write tomorrow's worries in a box and "put them away" (an animation folds the note into a paper boat that floats away).
- **Step 4: Sleep sounds**: rain, ocean, forest, white/brown noise, fan, Bangla monsoon rain 🌧️.
- **Step 5: Screen fade-out**: the screen slowly dims to black with a timer, and the sound fades out.
- **Sleep timer**: auto-stop audio after 15/30/45/60 min.

### 5.3 ⏰ Smart Sleep Schedule & Bedtime Nudge — P0
- User sets **wake-up time**, and the site calculates ideal bedtimes based on **90-minute sleep cycles**.
- **Bedtime reminder** via browser push notification (PWA): *"It's 11:00 PM. Your wind-down starts now 🌙."*
- **"Scroll-stopper" reminder**: an optional nudge after a chosen time, e.g. *"You planned to sleep 30 mins ago. Reels will still be there tomorrow."*
- Consistent schedule streaks (gentle, with no punishment for missing a day).

### 5.4 📊 Sleep & Mood Journal — P0
- A **10-second morning check-in**: "How did you sleep?" (5 emoji scale) plus hours slept plus mood.
- **Evening check-in**: screen time estimate, energy, stress level.
- **Weekly insight cards** in plain language: *"You slept 1.2 hrs more on days you did the wind-down."*
- A simple calendar heatmap of sleep quality.

### 5.5 🧠 "Dr. Mira": Virtual Wellness Guide — P0 (simple) / P1 (AI)
A friendly guide character that speaks like a **senior psychologist and nutritionist**.
- **P0 (rule-based):** contextual tips and messages written and reviewed by experts, e.g. if the user reports poor sleep 3 days in a row, show a sleep hygiene tip.
- **P1 (AI chat):** a conversational guide powered by an LLM with strict guardrails:
  - Answers questions on sleep hygiene, stress, screen habits, and nutrition.
  - Uses CBT-I (Cognitive Behavioural Therapy for Insomnia) based techniques.
  - **Never diagnoses or prescribes.**
  - Detects crisis language and shows helpline info (e.g. Kaan Pete Roi in Bangladesh, plus international lines).
- ⚠️ **Mandatory transparency:** clearly labeled as *"an AI wellness guide, not a licensed doctor."* We must not pretend to be a real doctor (this is both an ethical and a legal requirement). Content should ideally be **reviewed by a real psychologist and nutritionist** before launch.

### 5.6 🥗 Nutrition for Better Sleep & Energy — P1
- **"Eat for sleep" guide**: foods that help (bananas, warm milk, nuts, oats) and hurt (caffeine after 2 PM, heavy late dinners, sugar).
- **Caffeine cutoff calculator**: "If you sleep at 11 PM, your last tea/coffee should be before ~3 PM."
- **Hydration reminder** (daytime only).
- **Simple meal timing planner**: breakfast, lunch, dinner at least 2–3 hrs before bed.
- Local food context (e.g. *cha*, *rice-heavy dinners*, *late-night fuchka* 😄).

### 5.7 💼 Work-Life Balance Tools — P1
- **Focus timer (Pomodoro)** with a calming animation (a growing plant or a filling water glass).
- **"Work shutdown ritual"**: a 3-step end-of-workday checklist (review, plan tomorrow, close laptop), ending with a satisfying "day complete" animation.
- **Daily balance wheel**: a pie of Work / Rest / Family / Self / Screen, shown as a visual each day.
- **Break reminders**: stretch, eye rest (20-20-20 rule), walk.

### 5.8 📵 Digital Detox Challenges — P1
- 7-day and 21-day programs: *"No phone 30 mins before bed," "Phone outside the bedroom," "Grayscale mode after 10 PM."*
- One small task a day, with gentle progress visuals (a moon that fills up over the week).
- Practical how-tos: set Screen Time / Digital Wellbeing limits on Android and iOS.

### 5.9 📚 Learn Hub (Bite-Sized Articles) — P1
- 2-minute reads written in a doctor-like but friendly tone:
  - "Why Reels keep you awake: the dopamine loop explained"
  - "Blue light and melatonin"
  - "How much sleep do you actually need?"
  - "Anxiety at night: what to do"
- Each article ends with **one actionable step**, not a wall of text.

### 5.10 🏆 Gentle Gamification — P2
- Calm rewards: unlock new sleep sounds and night-sky themes (aurora, rainy window, Sundarbans night).
- "Moon phases" as a streak indicator instead of loud fire emojis.
- No leaderboards (to avoid competition stress).

### 5.11 👤 Accounts & Personalization — P0 (guest) / P1 (accounts)
- **Guest mode first**: everything works without sign-up, with data stored locally.
- Optional account (email or Google login) to sync across devices.
- Onboarding quiz (5 questions, under 60 seconds) to personalize: sleep goal, wake time, biggest struggle, work type, preferred language.

### 5.12 🌐 Other Cross-Cutting Features
- **PWA**: installable on the home screen, works offline (sleep sounds cached).
- **Bilingual**: English + Bangla toggle.
- **Auto night theme** based on local time.
- **Data export & delete** (privacy).

---

## 6. Animation & Visual Design Plan

The animations are the "magic" of the site. Their job is to **regulate the nervous system**: slow, rhythmic, predictable motion that the brain reads as safe.

### 6.1 Visual Language
| Element | Choice | Why |
|---|---|---|
| **Night palette** | Deep navy `#0B1026`, indigo `#1E2A5A`, lavender `#A8A3D9`, moon gold `#F5D7A1` | Low blue light, calming, dreamy |
| **Day palette** | Soft cream `#FAF7F2`, sage green `#A3C4A8`, sky `#BFD7EA` | Fresh, balanced, natural |
| **Typography** | Headings: *Fraunces* or *DM Serif Display*; Body: *Inter* or *Nunito*; Bangla: *Hind Siliguri* or *Noto Sans Bengali* | Soft, warm, highly readable |
| **Shapes** | Rounded corners (16–24px), organic blobs, no sharp edges | Rounded shapes feel safer |
| **Illustrations** | Flat or soft-gradient illustrations: moon, clouds, plants, a sleeping cat | Friendly, non-clinical |

### 6.2 Signature Animations

| # | Animation | Where | Technique | Psychological purpose |
|---|---|---|---|---|
| 1 | **Living night sky**: twinkling stars, slow parallax clouds, occasional shooting star | Landing, Sleep mode | Canvas / `tsParticles`, CSS keyframes | Awe and calm; the "stargazing effect" |
| 2 | **Breathing orb**: a glowing circle that expands and contracts with a soft gradient | Landing, Wind-down | Framer Motion / GSAP | Paced breathing slows heart rate |
| 3 | **Moon phase progress**: the moon fills from new to full as the week progresses | Streaks, challenges | SVG mask animation | Gentle sense of progress |
| 4 | **Paper boat worry release**: a typed worry folds into a boat and floats away on water | Brain dump | Lottie animation | Symbolic letting go (a CBT technique) |
| 5 | **Screen dim and fade to sleep**: brightness and saturation slowly drop to black | End of wind-down | CSS filter + overlay transition | Mimics sunset and signals the brain to produce melatonin |
| 6 | **Growing plant timer**: a seed grows into a plant during a focus session | Pomodoro | Lottie / SVG path animation | Reward without dopamine spikes |
| 7 | **Rain on window**: realistic droplets for the rain sound | Sleep sounds | WebGL shader (e.g. `raindrop-fx`) or video loop | Cozy, safe feeling |
| 8 | **Floating sleepy cat / guide avatar**: Dr. Mira as a softly animated character that blinks and breathes | Guide, tips | Lottie / Rive | A friendly, trustworthy presence |
| 9 | **Day-to-night transition**: the background shifts from sunset to night as bedtime approaches | Global | CSS gradient interpolation by time | Circadian cue |
| 10 | **Micro-interactions**: soft button "breathe" on hover, ripple on tap, gentle haptics on mobile | Everywhere | CSS transitions, Vibration API | Feels responsive and polished |

### 6.3 Animation Rules
- **Slow:** most loops are 4–8 seconds, matching a relaxed breathing rate (about 6 breaths/min).
- **Ease-in-out only.** No bouncy or jarring easings.
- **Never flash or strobe** (seizure safety).
- **Respect `prefers-reduced-motion`:** swap motion for gentle fades or static images.
- **Performance budget:** animations stay at 60fps on mid-range Android phones; pause when the tab is hidden.
- **Battery-aware:** reduce particle count on low-power devices.

### 6.4 Audio Design
- Royalty-free, loopable, seamless audio (rain, waves, forest, white/pink/brown noise, soft piano).
- Volume fades in over 3 seconds, never abruptly.
- Mixer: users can combine sounds (e.g. rain + soft piano).
- Narrated breathing guides in English and Bangla (calm, slow voice).

---

## 7. Information Architecture & User Flow

### 7.1 Sitemap
```
/                     → Calm Entry (landing + breathing orb)
/onboarding           → 5-question personalization quiz
/sleep                → Sleep Wind-Down Mode (hero)
   /sleep/sounds      → Sound mixer + timer
   /sleep/schedule    → Bedtime calculator & reminders
/journal              → Morning/evening check-in, insights
/guide                → Dr. Mira (tips → AI chat in v1.1)
/balance              → Focus timer, shutdown ritual, balance wheel
/nutrition            → Eat-for-sleep guide, caffeine calculator
/challenges           → Digital detox programs
/learn                → Bite-sized articles
/profile              → Settings, language, theme, data export/delete
/about, /privacy, /disclaimer
```

### 7.2 Primary Navigation (mobile bottom bar, 5 items max)
`🏠 Home` · `🌙 Sleep` · `📓 Journal` · `💬 Guide` · `⚖️ Balance`

### 7.3 Key User Journeys

**Journey A: "It's 1 AM and I can't stop scrolling"**
1. Opens site → night sky + breathing orb appears instantly.
2. Taps **"Help me sleep"**.
3. Chooses a 5-min or 10-min wind-down.
4. Breathing → brain dump → sleep sound starts.
5. Screen fades to black and the timer auto-stops the sound.
**Target: 2 taps to start winding down.**

**Journey B: First-time visitor (daytime)**
1. Landing → "Plan a better day."
2. Onboarding quiz (60 sec).
3. Gets a personalized plan: bedtime, caffeine cutoff, one detox challenge.
4. Enables bedtime reminder (push notification).

**Journey C: Morning check-in**
1. Push notification: "Good morning ☀️ How did you sleep?"
2. One tap on an emoji, then hours slept.
3. Sees a tiny insight card and today's tip from Dr. Mira.

---

## 8. Technical Architecture

### 8.1 Tech Stack

| Layer | Choice | Reasoning |
|---|---|---|
| **Frontend framework** | **Next.js 15 (React, App Router) + TypeScript** | SEO for the Learn Hub, fast SSR/SSG, strong ecosystem |
| **Styling** | **Tailwind CSS** + CSS variables for theming | Fast development, consistent design tokens, easy day/night themes |
| **UI components** | **shadcn/ui** (Radix-based) | Accessible by default, fully customizable |
| **Animation** | **Framer Motion** (UI), **GSAP** (complex timelines), **Lottie** (illustrations), **tsParticles** (stars) | The right tool for each type of motion |
| **Audio** | **Howler.js** / Web Audio API | Seamless loops, crossfades, mixing |
| **State management** | **Zustand** (client) + **TanStack Query** (server state) | Lightweight and simple |
| **Local storage** | **IndexedDB** via `idb` / Dexie | Guest mode and offline-first data |
| **PWA** | `next-pwa` / Serwist + Service Worker | Installable, offline, push notifications |
| **i18n** | `next-intl` | English + Bangla |
| **Backend** | **Next.js API routes / Route Handlers** (v1); split later if needed | One codebase, simpler deployment |
| **Database** | **PostgreSQL** (via **Supabase** or Neon) + **Prisma** ORM | Relational data, auth included with Supabase |
| **Auth** | **Supabase Auth** or **Auth.js** (Email magic link + Google) | Passwordless means less friction |
| **AI Guide (P1)** | LLM API (e.g. Claude) with a system prompt, guardrails, and a curated knowledge base (RAG) | Safe, controllable, expert-reviewed answers |
| **Push notifications** | Web Push (VAPID) + scheduled jobs (Supabase cron / Upstash QStash) | Bedtime and morning nudges |
| **Content (articles)** | **MDX** in repo (v1) → headless CMS (Sanity/Strapi) later | Experts can edit content without code |
| **Hosting** | **Vercel** (frontend + API) + Supabase (DB) | Zero-ops, global CDN, free tier for MVP |
| **Media / CDN** | Vercel Blob / Cloudflare R2 for audio files | Cheap, fast audio delivery |
| **Analytics** | **Plausible** or **PostHog** (privacy-friendly, self-hostable) | No invasive tracking, consistent with our values |
| **Monitoring** | Sentry (errors) + Vercel Analytics (Web Vitals) | Catch bugs and performance regressions |
| **Testing** | Vitest + React Testing Library (unit), Playwright (E2E), axe-core (a11y) | Quality and accessibility |
| **CI/CD** | GitHub Actions → Vercel preview deployments | Automated lint, test, deploy |

### 8.2 High-Level Architecture Diagram

```
                ┌──────────────────────────────────────────┐
                │              User's Browser               │
                │  (Mobile / Desktop — installable PWA)     │
                │                                            │
                │  Next.js React UI  ── Framer/GSAP/Lottie  │
                │  Zustand state     ── Howler.js audio      │
                │  IndexedDB (guest/offline data)            │
                │  Service Worker (cache + push)             │
                └───────────────┬──────────────────────────┘
                                │ HTTPS
                ┌───────────────▼──────────────────────────┐
                │        Vercel Edge / Next.js Server       │
                │  • SSR/SSG pages (Learn Hub, landing)      │
                │  • API Route Handlers (/api/*)             │
                │  • Auth middleware                         │
                └──────┬──────────────┬──────────────┬─────┘
                       │              │              │
         ┌─────────────▼───┐  ┌──────▼───────┐  ┌───▼──────────────┐
         │ Supabase Postgres│  │ Object store │  │  LLM API (P1)     │
         │ + Auth + Cron    │  │ (audio/img)  │  │  + Guardrails     │
         │ (Prisma ORM)     │  │ R2 / Blob    │  │  + RAG knowledge  │
         └──────────────────┘  └──────────────┘  └──────────────────┘
                       │
         ┌─────────────▼───────────┐
         │ Scheduler (cron/QStash) │──► Web Push → user's device
         │ bedtime & morning nudges│
         └─────────────────────────┘
```

### 8.3 Architecture Decisions (ADR Summary)
1. **Offline-first, guest-first.** All core features work without login; data lives in IndexedDB and syncs when the user signs up. *Reason:* removes friction for tired users and protects privacy.
2. **Monolith first (Next.js full-stack).** *Reason:* a small team ships faster; we split into services only if scale demands it.
3. **Content as code (MDX) for v1.** *Reason:* simple and version-controlled; we move to a CMS when non-developers edit often.
4. **Animations lazy-loaded.** Heavy Lottie/WebGL assets load only on pages that need them. *Reason:* fast first load.
5. **AI behind a feature flag (P1).** *Reason:* safety review is required before public release.

### 8.4 Folder Structure
```
unwind/
├── app/
│   ├── (marketing)/page.tsx          # Landing / Calm Entry
│   ├── onboarding/
│   ├── sleep/ (sounds, schedule)
│   ├── journal/
│   ├── guide/
│   ├── balance/
│   ├── nutrition/
│   ├── challenges/
│   ├── learn/[slug]/
│   ├── profile/
│   └── api/ (journal, schedule, push, guide, auth)
├── components/
│   ├── ui/                 # shadcn primitives
│   ├── animations/         # NightSky, BreathingOrb, MoonPhase, PaperBoat...
│   ├── audio/              # SoundMixer, SleepTimer
│   └── features/           # JournalCard, BedtimeCalculator...
├── lib/ (db, auth, i18n, sleep-math, push, ai-guardrails)
├── content/ (articles/*.mdx, tips/*.json)   # expert-reviewed content
├── public/ (audio/, lottie/, images/)
├── messages/ (en.json, bn.json)             # translations
├── prisma/schema.prisma
└── tests/ (unit/, e2e/)
```

---

## 9. Data Model (Initial)

```prisma
model User {
  id            String   @id @default(cuid())
  email         String?  @unique
  name          String?
  language      String   @default("en")   // "en" | "bn"
  timezone      String
  createdAt     DateTime @default(now())
  profile       Profile?
  sleepLogs     SleepLog[]
  moodLogs      MoodLog[]
  challenges    UserChallenge[]
  pushSubs      PushSubscription[]
}

model Profile {
  userId          String  @id
  wakeTime        String  // "07:00"
  targetBedtime   String  // "23:00"
  sleepGoalHours  Float   @default(8)
  mainStruggle    String  // "scrolling" | "stress" | "work" | "diet"
  workType        String  // "student" | "office" | "remote" | "shift"
  caffeineCutoff  String?
  theme           String  @default("auto")
}

model SleepLog {
  id          String   @id @default(cuid())
  userId      String
  date        DateTime
  bedtime     DateTime?
  wakeTime    DateTime?
  hoursSlept  Float?
  quality     Int      // 1–5
  windDownUsed Boolean @default(false)
  note        String?
}

model MoodLog {
  id         String   @id @default(cuid())
  userId     String
  timestamp  DateTime @default(now())
  mood       Int      // 1–5
  energy     Int      // 1–5
  stress     Int      // 1–5
  screenTimeEstimate Int? // minutes
}

model Challenge {
  id          String @id
  title       String
  days        Int
  tasks       Json   // daily tasks
}

model UserChallenge {
  id          String   @id @default(cuid())
  userId      String
  challengeId String
  startedAt   DateTime
  progress    Json     // completed days
}

model PushSubscription {
  id        String @id @default(cuid())
  userId    String
  endpoint  String @unique
  keys      Json
  type      String // "bedtime" | "morning" | "scroll-stopper"
}
```

---

## 10. API Design (v1)

| Method | Endpoint | Purpose |
|---|---|---|
| `GET/PUT` | `/api/profile` | Read or update profile and preferences |
| `GET/POST` | `/api/sleep-logs` | List or create sleep logs |
| `GET/POST` | `/api/mood-logs` | List or create mood check-ins |
| `GET` | `/api/insights?range=7d` | Weekly computed insights |
| `POST` | `/api/schedule/calculate` | Compute bedtimes from wake time (also runs client-side) |
| `POST` | `/api/push/subscribe` | Register push subscription |
| `GET/POST` | `/api/challenges` | List or join challenges, mark day complete |
| `POST` | `/api/sync` | Merge guest IndexedDB data into the account on sign-up |
| `POST` | `/api/guide/chat` *(P1)* | AI guide conversation (streamed, rate-limited, guarded) |

All endpoints are authenticated (except public content), rate-limited, and validated with **Zod**.

---

## 11. Content Strategy (the "Doctor" Voice)

The guide voice is that of a **warm, experienced psychologist and nutritionist**: calm, wise, never preachy.

**Tone examples**
- ✅ *"It's okay. Many people find it hard to put the phone down at night; your brain is wired to seek new things. Let's give it something gentler instead."*
- ✅ *"A light dinner 2–3 hours before bed helps your body rest instead of digest."*
- ❌ *"You're addicted to your phone and ruining your health."*

**Evidence-based foundations**
- CBT-I (Cognitive Behavioural Therapy for Insomnia) techniques
- Sleep hygiene guidelines (consistent schedule, dark room, no screens before bed)
- Mindfulness and paced breathing (4-7-8, box breathing)
- Circadian rhythm science (light exposure, meal timing, caffeine half-life)

**Content governance**
- All health content is **reviewed by a qualified psychologist and nutritionist** before publishing.
- Every article lists its sources.
- A clear **medical disclaimer** in the footer and on the Guide page.
- **Crisis safety:** if a user writes about self-harm or severe distress, we show helplines immediately (Bangladesh: Kaan Pete Roi; plus international resources) and stop normal chat flow.

---

## 12. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Performance** | LCP < 2.0s on 4G; Lighthouse score ≥ 90; JS bundle on landing < 150 KB gzipped |
| **Accessibility** | WCAG 2.2 AA; keyboard navigable; screen-reader labels; reduced-motion; contrast ≥ 4.5:1 |
| **Responsiveness** | Mobile-first (360px+), tablet, desktop |
| **Offline** | Wind-down, breathing, and cached sounds work fully offline |
| **Security** | HTTPS, CSP headers, Zod validation, rate limiting, row-level security (Supabase RLS), no secrets on the client |
| **Privacy** | Minimal data collection; GDPR-style export/delete; no selling data; no third-party ad trackers |
| **Reliability** | 99.5% uptime target; error monitoring with Sentry |
| **Browser support** | Last 2 versions of Chrome, Safari, Firefox, Edge; Android Chrome; iOS Safari 16.4+ (for web push) |
| **Localization** | All UI strings externalized; Bangla font rendering tested |

---

## 13. Development Roadmap

### Phase 0: Discovery & Design (Week 1–2)
- User interviews (5–10 target users), competitor review (Calm, Headspace, Sleep Cycle, BetterSleep)
- Brand, color palette, typography, mood board
- Wireframes → high-fidelity Figma designs for core screens
- Animation prototypes (breathing orb, night sky) to validate the "calm" feeling

### Phase 1: MVP (Week 3–8)
- [ ] Project setup: Next.js, Tailwind, shadcn, CI/CD, linting, testing
- [ ] Design system and theme (day/night tokens)
- [ ] Landing page with night sky and breathing orb
- [ ] Sleep Wind-Down Mode (breathing → brain dump → sounds → fade)
- [ ] Sound mixer and sleep timer
- [ ] Bedtime calculator and schedule
- [ ] Morning/evening journal (local storage)
- [ ] Rule-based Dr. Mira tips
- [ ] PWA (installable, offline sounds)
- [ ] English + Bangla
- [ ] Disclaimer, privacy, accessibility pass
- 🚀 **MVP launch (guest mode only)**

### Phase 2: v1.1 (Week 9–14)
- [ ] Accounts and cloud sync
- [ ] Push notifications (bedtime, morning, scroll-stopper)
- [ ] Nutrition module and caffeine calculator
- [ ] Work-life tools: focus timer, shutdown ritual, balance wheel
- [ ] Digital detox challenges
- [ ] Learn Hub (10–15 expert-reviewed articles)
- [ ] Weekly insights

### Phase 3: v1.2+ (Week 15+)
- [ ] AI Guide chat (after safety review)
- [ ] Gamification (unlockable themes and sounds)
- [ ] Headless CMS for experts
- [ ] Wearable / Health Connect / Apple Health integration (research)
- [ ] Native app wrapper (Capacitor) if PWA limitations hurt retention

---

## 14. Success Metrics (KPIs)

| Metric | Target (3 months post-launch) |
|---|---|
| Wind-down sessions completed per active user per week | ≥ 3 |
| Users reporting improved sleep quality (self-reported, week 1 vs week 4) | ≥ 40% |
| Average bedtime shift earlier (for users who log) | ≥ 30 mins |
| Day-7 retention | ≥ 25% |
| Day-30 retention | ≥ 12% |
| Time from landing to wind-down start | < 15 seconds |
| Lighthouse performance / accessibility | ≥ 90 / ≥ 95 |

> Note: we deliberately **do not** optimize for "time on site." A user who leaves quickly to sleep is a success.

---

## 15. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Users see it as "just another app" and don't return | High | Push nudges, a PWA home-screen icon, a strong first-night experience |
| AI guide gives harmful or incorrect health advice | High | Rule-based in MVP; AI only with guardrails, a RAG knowledge base, expert review, a disclaimer, and crisis detection |
| Pretending to be a real doctor (legal/ethical) | High | Clearly label the guide as an AI/virtual guide; expert-reviewed content; a visible disclaimer |
| Heavy animations slow down cheap phones | Medium | Performance budget, lazy loading, adaptive quality, reduced-motion fallback |
| iOS web push limitations | Medium | Requires iOS 16.4+ and a PWA install; show an install guide; fall back to calendar reminders (.ics download) |
| Audio licensing issues | Medium | Use only royalty-free/CC0 sounds or commission original audio |
| Privacy concerns with mood/sleep data | Medium | Guest-first local storage, encryption, export/delete, a transparent privacy policy |

---

## 16. Team & Roles (Suggested)

| Role | Responsibility |
|---|---|
| Tech Lead / Architect | Architecture, code reviews, DevOps |
| Frontend Developer(s) | UI, animations, PWA |
| Backend Developer | API, DB, auth, push, AI integration |
| UI/UX + Motion Designer | Design system, illustrations, Lottie animations |
| Content Writer | Articles and tips (EN + BN) |
| Advisors: Psychologist & Nutritionist | Content review, safety guidelines |
| QA | Testing, accessibility audits |

*(Solo developer? Follow the same phases, use stock Lottie files from LottieFiles, and keep the MVP scope to Sleep Mode + Journal + Schedule.)*

---

## 17. Next Steps

1. ✅ Review and approve this plan.
2. Finalize the name and brand direction.
3. Create Figma wireframes for: Landing, Sleep Mode, Journal, Schedule.
4. Build animation prototypes (breathing orb + night sky) to test the calm effect.
5. Set up the repo and start **Phase 1: MVP**.

---

*"The best work-life balance tool is one that knows when to let you go to sleep."* 🌙
