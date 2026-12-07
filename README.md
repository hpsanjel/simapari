# Simapari Digital Newspaper Platform

Simapari is a production-oriented, bilingual (Nepali and English) digital newspaper and editorial publishing platform built with Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, TipTap, and MongoDB (Mongoose).

## Tech Stack

- **Framework:** Next.js 16 (App Router, Cache Components, Turbopack)
- **Language:** TypeScript (strict mode)
- **UI & Styling:** Tailwind CSS v4, shadcn/ui, Lucide React
- **Rich Text Editor:** TipTap v3 (structured JSON storage + XSS-safe renderer)
- **Validation, Auth & Database:** Zod, `bcryptjs`, `jose` JWT sessions, MongoDB, Mongoose
- **Media Storage:** Cloudinary (isolated under `CLOUDINARY_ROOT_FOLDER`) with local dev fallback
- **Testing:** Vitest, React Testing Library, Playwright

## Local Development Setup

1. Copy `.env.example` to `.env.local` and configure your environment variables:

   ```bash
   cp .env.example .env.local
   ```

2. Seed initial categories, authors, tags, sample stories, and newsroom accounts:

   ```bash
   npm run seed
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) and admin CMS at [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Create production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript compiler checks
- `npm run test` — Run Vitest unit & React Testing Library component tests
- `npm run test:e2e` — Run Playwright end-to-end tests
- `npm run seed` — Seed development database fixtures

## Cloudinary Folder Isolation (Shared Cloud ID)

All uploaded assets are placed under a dedicated root namespace (`CLOUDINARY_ROOT_FOLDER`, defaulting to `simapari`) so Simapari can safely share a Cloudinary cloud ID with other sites:

- `simapari/articles/<category-slug>` — Cover images uploaded from the article editor
- `simapari/articles/content` — Inline images inserted inside TipTap rich text
- `simapari/authors` — Journalist profile avatars
- `simapari/advertisements` — Sponsor & ad creatives
- `simapari/media` — General media library assets

## Production Deployment Checklist (Vercel + MongoDB Atlas + Cloudinary)

1. **Environment Variables (Vercel Project Settings):**
   - `NEXT_PUBLIC_APP_URL` — Canonical HTTPS URL (e.g. `https://simapari.com`)
   - `MONGODB_URI` — MongoDB Atlas `mongodb+srv://...` URI
   - `MONGODB_DB_NAME` — `simapari`
   - `AUTH_SECRET` — Cryptographically random secret (`openssl rand -hex 32`)
   - `CRON_SECRET` — Secret used by Vercel Cron (`Authorization: Bearer ...`)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Required in production (`NODE_ENV=production` rejects local disk uploads)
   - `CLOUDINARY_ROOT_FOLDER` — `simapari`

2. **Scheduled Publishing Cron:**
   - [vercel.json](vercel.json) invokes `/api/cron/publish-scheduled` once daily (`0 0 * * *` UTC, Hobby-compatible) to publish due scheduled stories; homepage loads also sweep due scheduled stories automatically.

3. **Security & SEO Verification Post-Deploy:**
   - Verify `/sitemap.xml` and `/robots.txt` return valid responses.
   - Verify `/design-system` returns `404` for unauthenticated visitors in production.
   - Change or rotate any seeded account passwords in `/admin/users` before public launch.
