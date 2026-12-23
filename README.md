# 🎧 KEE PRINCE BEATZ — Beat Store for Music Producers

A complete beat-selling website: the producer uploads beats and videos from an admin
dashboard, artists create accounts, pay by **Mobile Money** or **bank transfer**, and the
files are **delivered by email** the moment payment clears.

Built with Next.js 14 (App Router), Tailwind CSS, SQLite and Paystack.

---

## ✨ What it does

### For the producer (`/admin`)
- **Upload beats** — audio master, tagged preview, cover art, BPM, key, mood, genre, tags
- **Four licence tiers per beat** with independent pricing (Basic / Premium / Exclusive / Buyout)
- **Upload videos** — YouTube links or video files, optionally linked to a beat
- **Orders dashboard** — see everything sold, resend delivery emails, mark orders paid,
  refund, reset download counters
- **Artists & subscribers** — who bought what, and lifetime spend
- **Message inbox** — read enquiries and reply; the reply is emailed to the artist
- **Email outbox** — every message the site composed, previewable as HTML
- **Studio calendar** (`/admin/bookings`) — every slot an artist has locked, who owes what on the
  day, mark a cash/MoMo deposit as received, complete, cancel or refund, resend the confirmation
- **Studio rates** — hourly price, min/max length and what is included per bookable service, on the
  same page under "Rates"
- **Settings** — brand, hero copy, currency, Paystack keys, bank + MoMo details, booking deposit %,
  opening hours, closed days and the studio policy

### For artists
- Create an account, log in, keep a permanent **library** of everything bought
- Preview every beat inline before buying
- **`/previews`** — every beat preview listed as one playable queue (tagged clip first, master
  when no clip was cut), with "play every preview" to audition the whole catalogue back to back
- The hero player carries the same queue, so the full catalogue is clickable from the homepage
- Cart + checkout with **Mobile Money (MTN / Vodafone / AirtelTigo)**, **bank transfer** or **card**
- Files **emailed instantly** plus re-downloadable from `/dashboard/library`
- **`/studio`** — book a recording / mixing / mastering slot and pay **only the deposit** (50% by
  default) with Mobile Money or card to lock it; the balance is settled at the studio
- `/dashboard/studio` — upcoming and past sessions, the ICS calendar file, pay an unpaid deposit,
  release a hold; `https://…/studio/booking/<reference>` is the same receipt for anyone off the email link
- Message the producer and read replies in-thread

### Automation
- Payment success → order marked paid → beat sales counter bumped →
  **exclusive/buyout purchases automatically retire the beat from the store** →
  delivery email sent with per-item, rate-limited download links.

---

## 🚀 Quick start

```bash
npm install
npm run demo:media   # generates playable demo beats + cover art
npm run dev          # http://localhost:3000
```

The database is created and seeded on first request. No configuration needed.

### Demo logins

| Role    | URL          | Email                 | Password    |
| ------- | ------------ | --------------------- | ----------- |
| Producer| `/admin/login` | `admin@beatvault.gh` | `admin123`  |
| Artist  | `/login`     | `artist@example.com`  | `artist123` |

Both are overridable with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars.
**Change them before going live.**

---

## Neon infrastructure (prepared; not deployed)

`neon.ts` declares a private `assets` bucket, Managed Better Auth, AI Gateway,
Realtime, and an example `hello` Function alongside the project's Postgres
service. The Neon skill and project-scoped MCP configuration are under
`.agents/` and `.codex/`. **These files alone do not create a Neon project or
enable any cloud services.**

Once the Neon API is reachable and a Neon account with access to organization
`org-billowing-breeze-04002154` has signed in with `neon login`, finish the
Ohio-region setup from this directory:

```bash
neon link --org-id org-billowing-breeze-04002154 \
  --project-name beatvault-studio --region-id aws-us-east-2 -y --no-config
neon config plan
neon config apply
```

`neon link` pulls connection variables into a Git-ignored `.env` file when the
project is linked. Review the plan before applying; use the Neon Console to
verify all services are available on the account's plan. Restart the coding
agent to load its MCP configuration and complete MCP sign-in on first use.

**The website still uses SQLite and its existing session/login
implementations.** Provisioning these Neon services does not migrate the
website's data or switch its runtime to Postgres or Better Auth — keep the
existing `DATABASE_PATH` for SQLite until that separate task is done.
**Object storage is wired up, though:** declare the `assets` bucket in
`neon.ts` (already declared, private), run `neon deploy`, set
`S3_BUCKET=assets`, and all uploads/reads/deletes go to Neon Storage via
presigned URLs (see [🗄 Storage](#🗄-storage)).

---

## ☁️ Deploying to Vercel

The app runs on Vercel's serverless runtime with zero configuration, but that
runtime has a **read-only filesystem** — only `/tmp` is writable. The app
detects this automatically (`src/lib/env.ts`):

- The **SQLite database** defaults to `/tmp/beatvault/data/beatvault.db`
  instead of `./data/`, so the first request no longer crashes with
  `ENOENT: mkdir '/var/task/data'`.
- **Runtime uploads** go to `/tmp/beatvault/public/uploads` and are served by
  the `/uploads/[...path]` route handler (see `src/app/uploads/[...path]/route.ts`).
- **Demo beats and cover art are generated at build time** (`prebuild` →
  `scripts/make-demo-media.mjs`), so a fresh deploy ships with playable previews
  in `public/uploads`.

⚠️ `/tmp` is **ephemeral and per-instance**: data survives between warm requests
but not across cold starts or instances. That's fine for trying the demo; for a
real store:

1. Use an external database (Turso, Neon, Vercel Postgres, …) — `src/lib/db.ts`
   is the only file to adapt, the exported helpers (`all`, `get`, `run`, `exec`)
   stay the same.
2. Configure the `S3_*` env vars so uploads land in object storage.
3. Only set `DATABASE_PATH` if you point it at a writable location (e.g. under
   `/tmp`); a relative path resolves against the read-only deployment root.

---

## 💳 Taking real payments

Out of the box the store runs a **simulated checkout** so you can test the complete
purchase → email → download flow with no keys. To go live:

1. Create a [Paystack](https://paystack.com) account (Ghana, Nigeria, South Africa, Kenya).
2. Put your keys in `.env.local` **or** paste them into `Admin → Settings → Payments`:

   ```env
   PAYSTACK_SECRET_KEY=sk_live_xxxxxxxxxxxx
   NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_xxxxxxxxxxxx
   ```

3. Add the webhook URL in your Paystack dashboard:

   ```
   https://your-domain.com/api/paystack/webhook
   ```

4. The simulated checkout disables itself automatically once a secret key is present.

Mobile money, bank transfer, USSD, QR and card channels are all requested from Paystack;
the buyer picks one at checkout and it is recorded on the order.

---

## 🎙 Studio bookings — half now, half at the studio

`/studio` is a five-step booking flow modelled on the way producers actually run a room: pick a
service, pick a date and how many hours, tap a free start time, leave notes for the engineer, then
pay a **deposit** — 50% by default — to lock the slot. Everything else about the money path is the
same engine the beat store already uses (Paystack, idempotent completion, demo checkout when no keys
are set).

```
artist on /studio ──▶ POST /api/studio/book      (re-priced from the DB, slot held as `pending`)
                          │
                          ├─ demo mode / "hold my slot" ──▶ /studio/confirm?reference=BK-…
                          └─ live ──▶ Paystack (amount = deposit only) ──▶ /studio/confirm?reference=BK-…
                                          │
              webhook `charge.success` ───┤  references starting BK- go to completeBooking()
                                          ▼
                          deposit_paid · receipt email · producer notified with the balance owed
```

**Rules the engine enforces** (all re-checked server-side, never trusted from the client):

| Rule | Where it comes from |
| --- | --- |
| Hourly rate × hours = price, deposit = `studio_deposit_percent`% | `bookings.price / deposit / balance` |
| Session must fit inside `studio_open_hour`–`studio_close_hour` | `availability()` |
| Closed days are not bookable | `studio_open_days` (Sunday = 0, `1-6` = Mon–Sat) |
| A slot overlaps nobody — holds count too, studio-wide not per service | `takenRanges()` |
| Same-day starts inside 2 hours are hidden | `slotInPast()` |
| An unpaid hold dies after 45 minutes and the slot returns | `releaseStaleHolds()` |

Statuses: `pending → deposit_paid → confirmed → completed`, with `cancelled`, `refunded` and
`expired` for the ones that never happened. The balance is deliberately **not** charged online: it
is collected at the studio, and `Admin → Studio` is where the producer marks a deposit or a full
payment as received (which emails the artist a receipt too).

Settings live in `Admin → Settings → Studio bookings`: `studio_bookable` (kill switch),
`studio_deposit_percent`, `studio_open_hour`, `studio_close_hour`, `studio_open_days`,
`studio_address`, `studio_phone`, `studio_policy`. Services are priced in `Admin → Studio → Rates`,
and a service with no rate falls back to an enquiry link instead of a payment button.

---

## 📧 Email delivery

Delivery emails are **always composed**. Whether they are actually sent depends on SMTP:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=you@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=KEE PRINCE BEATZ <orders@beatvault.gh>
```

Without SMTP the app stays fully functional: every message is rendered and stored in
**Admin → Email outbox**, where you can preview the exact HTML the customer would receive.
This makes the whole flow testable before you own a domain.

Emails sent: welcome, beat delivery (with download links), order notification to the
producer, contact-form notification, and producer replies.

---

## 🗄 Storage

Uploads default to local disk (`public/uploads`). To use real object storage —
AWS S3, Cloudflare R2, MinIO, Backblaze B2, Wasabi, or a **Neon Storage bucket**
(the private `assets` bucket declared in `neon.ts`):

```env
# Generic S3-compatible provider:
S3_BUCKET=beatvault
S3_REGION=auto
S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...

# Neon Storage: `neon deploy` injects AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY,
# AWS_ENDPOINT_URL_S3 and AWS_REGION automatically — just add:
S3_BUCKET=assets
```

The storage driver is selected automatically — no code changes needed. In S3
mode the app stores a stable `/api/media/<key>` URL in the database and serves
every read (previews, covers, videos, paid downloads) as a **short-lived
presigned URL**, so private buckets work end to end — set `S3_SIGNED_TTL` to
change the link lifetime (default 1 hour). Deleting a beat or video also
deletes its files from the bucket. Optional knobs: `S3_PUBLIC_URL` (public
bucket/CDN base), `S3_FORCE_PATH_STYLE`, `S3_ACL`, `S3_CACHE_CONTROL`.

---

## 🧱 Tech notes

| Concern  | Choice |
| -------- | ------ |
| Framework| Next.js 14 App Router (server components + route handlers) |
| Styling  | Tailwind CSS with a custom red/ink design system |
| Database | SQLite via the `node:sqlite` built-in — **zero native compilation** |
| Auth     | Signed JWT session cookies (`jose`) + bcrypt password hashing |
| Payments | Paystack (mobile money, bank, card, USSD) with HMAC-verified webhooks |
| Email    | Nodemailer SMTP with an outbox fallback |
| Storage  | Local disk or S3-compatible object storage |

### Layout

```
src/
  app/
    page.tsx                 animated homepage / hero
    beats/                   catalogue + beat detail
    previews/                every beat preview, listed as one queue
    videos/  about/  contact/  licensing/
    login/  register/        artist auth
    dashboard/               artist library, messages, account
    admin/                   producer dashboard (beats, videos, orders,
                             artists, messages, outbox, settings)
    api/                     auth, checkout, download, contact, admin CRUD
  components/                UI (Hero, BeatCard, players, managers…)
  lib/
    db.ts                    schema, migrations, seeding, query helpers
    auth.ts  paystack.ts  mailer.ts  storage.ts  complete.ts  fulfill.ts
scripts/make-demo-media.mjs  synthesises the demo beats & cover art
```

### Security notes

- Prices are **always recalculated server-side** from the database — the client only
  sends beat IDs and licence names.
- Download links are unguessable per-item tokens, limited to 5 downloads, and locked
  until the order is paid.
- Paystack webhooks are verified with an HMAC-SHA512 signature.
- Session cookies are `httpOnly`, `sameSite=lax`, and `secure` in production.
- Admin routes are guarded by a role claim checked on the server.
- Set a strong `AUTH_SECRET` in production.

---

## 📜 Scripts

```bash
npm run dev        # dev server on 0.0.0.0:3000
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # TypeScript, no emit
npm run demo:media # regenerate demo beats + covers
```

## 🐛 Troubleshooting

**Beats show "no preview"** — the audio file was never uploaded, or you cloned fresh and
`public/uploads` is empty. Run `npm run demo:media` or upload a file in the admin editor.

**Emails not arriving** — check `Admin → Email outbox`. If the status is `stored`, SMTP is
not configured yet.

**"Demo mode" banner at checkout** — no Paystack secret key is set. Add one and it disappears.

**Reset everything** — delete `data/beatvault.db` and restart; the schema and demo content
are recreated automatically.
