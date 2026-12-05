# Deploying New Paradise Public School

Two stages, both on free tiers: ship the static demo now for a private "production
check", then deploy the Next.js + Prisma app when it is built.

## Recommended stack

| Layer | Free service | Why this one |
|---|---|---|
| Static demo | **Cloudflare Pages** | Private GitHub repos, unlimited static bandwidth, 500 builds/month |
| Private access | **Cloudflare Access** (Zero Trust) | Email one-time-PIN gate; free plan currently covers up to 50 users |
| Next.js app (later) | **Vercel Hobby** | Zero-config Next.js, a preview URL per push, free Vercel Authentication |
| Postgres (later) | **Neon Free** | 1 GB, 10 branches, autosuspend, Prisma-compatible |
| Uploads (later) | **Cloudflare R2** | 10 GB free, no egress fees |
| Email (later) | **Resend Free** | 3,000 emails/month, 100/day |

Keep the demo and the real app on separate URLs. Use fake data on both until the
school signs off on a privacy policy and the auth model is finished.

---

## Stage 1 — static demo, private (Cloudflare Pages)

The site is plain HTML/CSS/JS with no build step. `index.html` is at the repo root.

1. **Connect the repo**
   - Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
   - Authorise GitHub and pick `asanup32/New-Paradise-Public-School` (private repos work).
2. **Build settings**
   - Project name: `new-paradise-public-school` → URL `https://new-paradise-public-school.pages.dev`.
   - Production branch: `main`.
   - Framework preset: **None**; build command: *(empty)*; build output directory: `/`.
   - **Save and Deploy**.
3. **Lock it down with Access**
   - Cloudflare dashboard → **Zero Trust** → **Access** → **Applications** → **Add an application**
     → **Self-hosted**.
   - Application domain: `new-paradise-public-school.pages.dev` (path `*`).
   - Policy: **Allow** → **Emails** → your email address.
   - Login method: **One-time PIN**.
   - Add a second application for preview URLs: `*.new-paradise-public-school.pages.dev`.
4. **Verify**
   - Open the URL in a private window — you should be asked for an email code.
   - `robots.txt` already disallows indexing and `_headers` sends `X-Robots-Tag: noindex`.

Every push to `main` redeploys. Pull requests get preview URLs, also behind Access.

### Alternative: Vercel Hobby

1. vercel.com → **Add New** → **Project** → import the repo.
2. Framework preset **Other**, build command empty, output directory `.` → **Deploy**.
3. Project → **Settings** → **Deployment Protection** → **Vercel Authentication** →
   scope **All Deployments**. Only your Vercel account can open the site (free).
4. Note: Vercel's Hobby plan is for personal/non-commercial use. A school site should
   be re-checked against their terms before it becomes the official public site;
   Cloudflare Pages has no such restriction.

---

## Stage 2 — the real app (Vercel + Neon)

Do this when the Next.js app exists (recommended location: `web/` in this repo).

### 1. Create the database

1. neon.com → **New Project** → name `npps`, region closest to Gorakhpur
   (Singapore `aws-ap-southeast-1` is usually the nearest available).
2. Create two branches: `main` (production) and `staging`.
3. Copy two connection strings from each branch:
   - **Pooled** (`...-pooler...`) → `DATABASE_URL` (used by the app/serverless).
   - **Direct** (no `-pooler`) → `DIRECT_URL` (used by Prisma migrations).

### 2. Prisma

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

Run `npx prisma migrate deploy` against the direct URL. Keep SQLite locally only if you
want; the schema stays Postgres-shaped so this switch is mechanical.

### 3. Vercel project

1. Import the repo, set **Root Directory** to `web/`.
2. Add environment variables per environment:

   | Variable | Production | Preview |
   |---|---|---|
   | `DATABASE_URL` | Neon `main` pooled | Neon `staging` pooled |
   | `DIRECT_URL` | Neon `main` direct | Neon `staging` direct |
   | `AUTH_SECRET` | random 32+ bytes | random 32+ bytes |

3. Enable **Vercel Authentication → All Deployments** so nothing is public while the
   app is incomplete.
4. Optional: install the **Neon Vercel integration** to create a database branch per
   preview deployment (free; branch limit is 10 per project).

### 4. Uploads and email

- Store question papers and photos in **R2** (or Vercel Blob), not on the filesystem —
  serverless functions have no persistent disk.
- Replace the static app's `formsubmit.co` with **Resend** server-side; keep the API key
  in Vercel env vars.

---

## Safety rules for the "production check" period

- **No real student data.** Use the demo accounts and seeded names until the school
  approves a privacy policy, consent language, and data-retention rules.
- Keep **staging and production databases separate** (Neon branches). Never point a
  preview deployment at production data.
- Gate every URL with **Access** or **Vercel Authentication**, and keep `noindex`.
- Secrets live only in the platform's env vars — never in git. `.env*` is ignored.
- Before each migration, take a Neon snapshot (free plan keeps one manual snapshot and
  6 hours of history).
- Aadhaar stays last-4 only; do not add full Aadhaar, bank details, or medical data
  without a written policy.

## Free-tier limits worth knowing

| Service | Free allowance | Watch out for |
|---|---|---|
| Cloudflare Pages | 500 builds/mo, 20k files, 25 MiB/file | Builds time out at 20 min |
| Cloudflare Access | Up to 50 users (current free Zero Trust plan) | Check current limits before a large rollout |
| Vercel Hobby | 100 deployments/day, 300 s function max | Non-commercial use only |
| Neon Free | 1 GB/project, 100 CU-hours/mo, 10 branches | Compute sleeps after 5 min idle (first query is slower) |
| Supabase Free | 500 MB, 2 projects | **Pauses after 1 week of inactivity** — poor for a live school site |
| Turso Free | ~9 GB SQLite | Needs Prisma's libSQL driver adapter |

Limits change; confirm on the provider's pricing page before launch.
