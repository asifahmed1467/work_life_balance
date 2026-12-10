# Backend options: Supabase or local-only

A decision document. Nothing here has been built.

## Short answer

**Stay local-only for now.** Move to Supabase when at least one of these becomes a real need: using Unwind on two devices, reminders that arrive while the site is closed, or the AI guide.

## Today (local-only)

Everything is stored in the visitor's browser (IndexedDB and localStorage). There is no account and no server holding user data. The site can be hosted as an ordinary Next.js app.

## Comparison

| | Local-only (today) | Supabase |
|---|---|---|
| **Where sleep and mood data live** | Only on the person's device | On the device and in a Postgres database you run through Supabase |
| **Who could see it** | Anyone with access to that device and browser | Also you (as project owner), Supabase as the processor, and an attacker if access rules are wrong |
| **If the phone is lost or browser data cleared** | Data is gone unless it was downloaded | Restored after sign-in |
| **Several devices** | No | Yes |
| **Reminders while the site is closed** | No. Calendar (.ics) reminders cover bedtime | Possible, with web push plus a scheduled job |
| **AI guide** | No: an API key cannot be kept secret in the browser | Possible, from a server function. The model is billed separately |
| **Sign-up friction** | None | None if accounts stay optional |
| **Works offline** | Yes | Yes, if the device stays the primary copy, which adds sync work |
| **Privacy page** | "Nothing is sent to us" stays true | Must be rewritten: what is stored, where, for how long, how to delete it |
| **Legal duties** | Few | You hold health-related personal data: consent, deletion, breach handling, age limits (the audience starts at 16) |

## Cost

| | Local-only | Supabase |
|---|---|---|
| **Database and sign-in** | 0 | Free plan: 0, but projects pause after a week without activity and you get two active projects. Pro: from $25 a month, no pausing |
| **Hosting** | Your Next.js host's price | The same, plus the above |
| **Sign-in emails** | None | An email provider is likely needed for real use |

Prices were checked by web search in December 2026 and can change. Confirm on [supabase.com/pricing](https://supabase.com/pricing) before deciding. The [billing FAQ](https://supabase.com/docs/guides/platform/billing-faq) covers pausing.

## Effort

Rough estimates for one developer. They are judgement, not measurements.

| Piece | Effort |
|---|---|
| Stay local-only | Nothing |
| Optional accounts (email link) | 2 to 4 days |
| Database tables and row-level security, with tests | 2 to 3 days |
| Sync, including merging guest data on first sign-in and handling conflicts | 4 to 7 days |
| Account deletion, new privacy text, consent | 1 to 2 days |
| Web push and scheduled reminders | 3 to 5 days |
| AI guide with safety rules (expert review not included) | 2 weeks or more |

Accounts with sync come to roughly two to three weeks. Push and the AI guide are extra.

## A middle path

- **Backup file import.** Settings already downloads your data. Adding "restore from file" moves data between devices with no server. About one day.
- **Push only.** A very small server that stores only a push subscription and a reminder time, with no sleep or mood data. Less to protect, but still a server to run, and the privacy page would need updating.

## If you choose Supabase

1. Keep guest mode as the default; accounts stay optional.
2. Turn on row-level security on every table before any real data arrives, and test it.
3. Never put the service-role key in browser code.
4. Never store the worry box text. It is not stored today.
5. Pick the data region with your users in mind and say so on the privacy page.
