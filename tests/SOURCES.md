# Sources and health claims to check

For the user to check by hand. **Everything here is unverified.** QA did not look anything up and has
not confirmed that a source exists, that its details are right, or that it says what the text says.
For each source check: it exists; authors, title, journal and year (titles may be shortened); and that
it supports the claims listed under it.

## Sources cited in `content/articles.ts`

| # | Status | Source as written | Article | Claims it appears to be there to support |
|---|--------|-------------------|---------|------------------------------------------|
| S1 | unverified | Kroese FM et al. Bedtime procrastination. Frontiers in Psychology, 2014. | reels-and-sleep | People stay up to reclaim time after a full day. |
| S2 | unverified | Exelmans L, Van den Bulck J. Bedtime mobile phone use and sleep in adults. Social Science & Medicine, 2016. | reels-and-sleep | Phone use at bedtime affects adults' sleep. |
| S3 | unverified | Chang AM et al. Evening use of light-emitting eReaders negatively affects sleep. PNAS, 2015. | blue-light | Bright, bluish evening light can delay the melatonin signal. |
| S4 | unverified | Watson NF et al. Recommended amount of sleep for a healthy adult. Sleep, 2015. | how-much-sleep | Most adults do best with 7 hours or more. |
| S5 | unverified | Paruthi S et al. Recommended amount of sleep for pediatric populations. Journal of Clinical Sleep Medicine, 2016. | how-much-sleep | Teenagers usually need 8 to 10 hours. |
| S6 | unverified | Edinger JD et al. Behavioral and psychological treatments for chronic insomnia. Journal of Clinical Sleep Medicine, 2021. | night-anxiety | CBT-I is a therapy made for sleep trouble. |
| S7 | unverified | Drake C et al. Caffeine effects on sleep taken 0, 3, or 6 hours before going to bed. Journal of Clinical Sleep Medicine, 2013. | cha-and-coffee | A large dose 6 hours before bed cut sleep by more than an hour. |

## Health claims in the Learn articles

"Cited" means a source in that article seems aimed at the claim. It does not mean it was checked.

| Status | Article | Claim | Source |
|--------|---------|-------|--------|
| unverified | reels-and-sleep | Short videos have no natural end, and an unpredictable reward keeps you scrolling. | none obvious |
| unverified | reels-and-sleep | Calling this a "dopamine loop" is a simplification, but the pull is real. | none |
| unverified | reels-and-sleep | Many people stay up to reclaim time; it is not weak will. | S1? (check the "not weak will" part) |
| unverified | reels-and-sleep | Step: charge the phone out of arm's reach (implied to help sleep). | S2? |
| unverified | blue-light | Melatonin rises in the evening and signals night. | S3? |
| unverified | blue-light | Bright, especially bluish, light can delay that signal. | S3 |
| unverified | blue-light | Night mode helps a little but does not make a screen sleep-friendly. | none |
| unverified | blue-light | What you watch keeps the mind busy; dimmer light and quieter activity do more than night mode. | none |
| unverified | blue-light | Step: dim room lights an hour before bed. | none obvious |
| unverified | how-much-sleep | Most adults do best with 7 hours or more. | S4 |
| unverified | how-much-sleep | Teenagers usually need 8 to 10 hours; people differ. | S5 |
| unverified | how-much-sleep | A regular wake time matters as much as the number of hours. | none |
| unverified | how-much-sleep | Heavy eyes and short temper in the afternoon can mean you need more sleep. | none |
| unverified | night-anxiety | Trying hard to force sleep often makes worries louder. | none obvious |
| unverified | night-anxiety | Breathing out longer than in (offered as help with worry). | none |
| unverified | night-anxiety | If awake after about 20 minutes, get up, sit somewhere dim, return when sleepy. | S6? (check) |
| unverified | night-anxiety | A doctor or therapist can help; CBT-I is made for sleep trouble. | S6 |
| unverified | night-anxiety | Step: write the worry down with one thing to do tomorrow. | none |
| unverified | cha-and-coffee | Caffeine blocks sleepiness and leaves the body slowly. | S7? |
| unverified | cha-and-coffee | A large dose 6 hours before bed cut sleep by more than an hour (one study). | S7 |
| unverified | cha-and-coffee | Cha, coffee, energy drinks and cola all contain enough to count. | none |
| unverified | cha-and-coffee | Step: swap evening cha for warm water or milk. | none |

## Nutrition page: no claim has a source

`components/features/Nutrition.tsx` cites nothing. It does say the ideas are general and not reviewed
by a nutritionist.

| Status | Claim | Source |
|--------|-------|--------|
| unverified | Last cha or coffee should be 8 hours before bed (`CAFFEINE_CUTOFF_HOURS`, `lib/sleep-math.ts`). | none on the page |
| unverified | Caffeine wears off slowly, and people differ. | none |
| unverified | Meal rhythm: breakfast 1 hour after waking, lunch 6 hours after waking (`lib/balance.ts`). | none |
| unverified | Dinner should end 2 to 3 hours before bed. | none |
| unverified | In the evening, small sips of water so you do not wake in the night. | none |
| unverified | Drink through the day when thirsty. | none |
| unverified | A banana or a few nuts as a light evening snack can help sleep. | none |
| unverified | A cup of warm milk can help sleep, if it agrees with you. | none |
| unverified | Oats, dal and vegetables through the day can help sleep. | none |
| unverified | A smaller plate of rice at night can help sleep. | none |
| unverified | Cha or coffee late in the day (milk cha too) can get in the way of sleep. | none |
| unverified | A heavy dinner right before bed can get in the way of sleep. | none |
| unverified | Sweets and soft drinks at night can get in the way of sleep. | none |
| unverified | Late-night fuchka or very spicy food can get in the way of sleep. | none |

## Support lines shown on `/learn/night-anxiety` (`components/features/HelpCard.tsx`)

Not health claims, but a wrong number would matter most. Please call or check these yourself.

| Status | Item |
|--------|------|
| unverified | Kaan Pete Roi, 09612-119911, 3 PM to 3 AM every day. |
| unverified | 999 for immediate danger. |
| unverified | findahelpline.com for outside Bangladesh. |

Not covered here: the health suggestions in `content/challenges.ts`, the 20-20-20 style eye break on
`/balance`, and `content/tips.json`.

## Phase 2 additions (body scan, sounds, reminders, timer, sky themes, More)

Checked by reading: no new cited source and no new explicit health claim. The body-scan cues
(`lib/body-scan.ts`) are relaxation instructions, not claims. They do imply that a body scan helps
with winding down; that is **unverified** and has no source in the app. The Learn articles and the
Nutrition page text are unchanged, so the tables above still apply.
