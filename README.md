# SQA Portfolio + Hidden CMS — Md Jaker Ullah Chowdhury Nahin

Full-stack **Next.js 16 (App Router) + TypeScript + Supabase (Postgres, Auth, Storage)** portfolio powered by a **hidden database-driven CMS** on Free Tier (Vercel Hobby + Supabase Free).

> **বাংলা নোট:** এই পোর্টফোলিওটির ডিজাইন ও পাবলিক অভিজ্ঞতা আগের স্ট্যাটিক সাইটের মতোই রাখা হয়েছে, তবে সব লেখা, প্রজেক্ট, অভিজ্ঞতা, ছবি ও CV এখন ডেটাবেস থেকে আসে এবং একটি লুকানো প্রাইভেট অ্যাডমিন পোর্টাল থেকে বদলানো যায়।

---

## Architecture Overview

- **Public Portfolio (`/`):** Statically rendered from `published` Postgres rows via stateless queries (`revalidate = false`), using the preserved design tokens and `css/style.css`. On-demand cache revalidation runs automatically on Publish and CV changes.
- **CV Download (`/cv`):** Streams the currently active CV PDF from Supabase Storage with its exact configured `Content-Disposition` filename.
- **Hidden Admin Studio (`/${ADMIN_PATH}`):**
  - Routed exclusively via `proxy.ts` to internal `/_studio` only when the exact secret `ADMIN_PATH` segment matches.
  - Direct hits to `/_studio`, `/admin`, `/login`, `/dashboard`, `/wp-admin`, and 25+ guessed URLs return a generic public `404` page.
  - Protected by Supabase Auth (email + password, sign-ups disabled), single-admin `ADMIN_EMAIL` check, Postgres Row Level Security (`is_cms_admin()`), `httpOnly` session cookies (30-min idle / 12-hour max timeout), XSS HTML/SVG sanitization, and activity audit logs.
- **Keep-Alive Cron (`/api/cron/keepalive`):** Configured in `vercel.json` to run daily (`0 3 * * *`) with `CRON_SECRET` so Supabase Free does not pause from inactivity.

---

## Project Structure

```
├── app/
│   ├── (public)/          # Public layout, theme bootstrap, statically rendered portfolio page
│   ├── (studio)/_studio/  # Hidden CMS Admin portal (blocked unless routed via secret ADMIN_PATH)
│   ├── api/               # /api/revalidate, /api/cron/keepalive, /api/preview/exit
│   ├── cv/route.ts        # Active CV PDF download endpoint
│   ├── layout.tsx         # Root HTML + Google Fonts
│   └── not-found.tsx      # Public generic 404 parity page
├── components/
│   ├── public/            # 15 database-driven public UI sections, modals, test runner & lightbox
│   └── studio/            # CMS Studio UI, drag-and-drop lists, Tiptap rich editor, Media/CV managers
├── css/style.css          # Original public portfolio stylesheet (preserved)
├── lib/
│   ├── actions/cms.ts     # Server Actions (draft edit, reorder, media/CV upload, preview, publish, rollback)
│   ├── auth/              # Server-side Supabase auth, timeouts, gateway check, activity log
│   ├── db/                # Snapshot loaders & atomic publish/revision/backup mutations
│   ├── sanitize/          # HTML & SVG sanitization (XSS safe)
│   ├── security/          # Path blocker, ADMIN_PATH matcher, CSP headers
│   └── validation/        # Strict Zod schemas
├── supabase/
│   ├── migrations/        # 0001_initial_schema.sql & 0002_rls_and_storage.sql
│   ├── seed-data.ts       # Full portfolio baseline dataset
│   ├── seed-projects.ts   # All 26 baseline SQA & development projects
│   └── seed.ts            # Idempotent CLI seed & Storage asset uploader
├── tests/
│   ├── unit/              # Vitest unit tests
│   └── e2e/               # Playwright security, functional & visual regression suites
├── proxy.ts               # Security headers, CSP, 404 masking & hidden studio rewrite
└── ADMIN_GUIDE.md         # Step-by-step owner CMS guide (English + Bangla notes)
```

---

## First-Time Cloud Setup (Supabase Free + Vercel Hobby)

> **বাংলা নোট:** প্রথমবার লাইভ করার জন্য নিচের ধাপগুলো পরপর করুন।

### 1. Create Supabase Free Project
1. Go to [supabase.com](https://supabase.com) and create a free project.
2. In **Authentication -> Providers -> Email**:
   - Ensure **Email** provider is enabled.
   - Disable **Allow new users to sign up** ("Disable sign-ups") so no public user can ever register.
3. In **Authentication -> Users**: click **Add user** -> create your single admin user with your email (`nahinchowdhuryfci@gmail.com`) and a strong password. Check "Auto Confirm User".
4. Open **SQL Editor** in Supabase and run:
   - First: `supabase/migrations/0001_initial_schema.sql`
   - Second: `supabase/migrations/0002_rls_and_storage.sql`
   *(This creates all 25 tables, indexes, `updated_at` triggers, `media` Storage bucket, and strict Row Level Security policies.)*

### 2. Configure Local Environment Variables
Copy `.env.example` to `.env.local` and fill in your values:

```env
NEXT_PUBLIC_SITE_URL=https://mdjakerullahchowdhurynahin.vercel.app
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_PATH=replace-with-32-char-random-url-safe-secret
ADMIN_EMAIL=nahinchowdhuryfci@gmail.com
REVALIDATE_SECRET=replace-with-random-secret
CRON_SECRET=replace-with-random-secret
```

Generate strong random secrets locally using Node:
```bash
node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
```

### 3. Install Dependencies & Seed the Database
```bash
npm install
npm run db:seed
```
`npm run db:seed` uploads your profile photo, dark/light SVG diagrams, and active CV PDF into Supabase Storage, creates `draft` + `published` content rows for all sections & 26 projects, and saves **Revision v1**.

### 4. Local Development & Testing
```bash
npm run typecheck    # Strict TypeScript check
npm run lint         # ESLint check
npm test             # Vitest unit tests
npm run test:e2e     # Playwright security + functional + visual suite (runs self-contained mock Supabase server)
npm run build        # Production Next.js build
npm run dev          # Local dev server (with .env.local configured)
```

### 5. Deploy to Vercel Hobby
1. Add all variables from `.env.local` inside **Vercel Dashboard -> Project Settings -> Environment Variables** (for Production & Preview).
2. Deploy via Git push (`main` branch).
3. Verify the public site at `/` and log in to your private CMS at `https://your-domain.vercel.app/<ADMIN_PATH>`.
