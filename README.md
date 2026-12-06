# Varun Kehlawat — Developer Portfolio

Full-stack developer portfolio built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Three.js**, **Motion**, and **MongoDB Atlas (Mongoose)**.

Live site: [https://varun-portfolio-ten-xi.vercel.app](https://varun-portfolio-ten-xi.vercel.app)

## Features

- **Dark Editorial + Frosted Glass UI:** `Instrument Serif`, `Inter`, and `JetBrains Mono` typography on an obsidian-and-ember palette with `prefers-reduced-motion` support and WCAG AA contrast.
- **Single-Draw-Call 3D Particle Backdrop:** Lazy-loaded WebGL particle morphing scene tied smoothly to scroll sections and interactive capability selection, with graceful 2D fallback.
- **Interactive 3D Project Showcase:** Angled `-32deg` 3D card deck (`ProjectCardDeck3D`) with sandboxed live preview iframes, mobile stack mode, keyboard navigation, and Expanded Live Preview Modal.
- **Database-Backed Admin Dashboard (`/admin`):** Hidden (`noindex`) administrative workspace featuring KPI & Activity Telemetry (`Overview`), Live Copy & 3D Settings (`Site Content & 3D`), Full Projects CRUD (`Projects Manager`), Skills & Process editing, and Contact Inbox management backed by MongoDB Atlas + Mongoose (with automatic static fallback when `MONGODB_URI` is absent).

## Tech Stack

- **Framework:** Next.js 14.2.35 (App Router), React 18, TypeScript (strict)
- **Styling & Motion:** Tailwind CSS 3.4, Motion (`motion/react`), Lucide Icons
- **3D & Previews:** Three.js (`THREE.Points` single-draw-call shaders), sandboxed live project iframes
- **Backend & Database:** Next.js Route Handlers, MongoDB Atlas + Mongoose (`9.x`), `bcryptjs`, `jsonwebtoken`

## Local Setup

```powershell
# 1. Install dependencies
npm install

# 2. Copy environment template and fill in values
Copy-Item .env.example .env.local

# 3. Seed MongoDB collections cleanly (optional — populates only empty collections)
npm run seed

# 4. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database Setup (MongoDB Atlas M0 Free Tier)

Vercel production functions run on a read-only filesystem and across ephemeral instances, so live content edits, contact inquiries, rate limiting, and activity logs persist to **MongoDB Atlas**:

1. Create a free **M0** cluster in MongoDB Atlas and add a database user + Network Access rule (allow Vercel serverless IPs `0.0.0.0/0`).
2. Copy the connection URI (`mongodb+srv://...`) into `MONGODB_URI` inside `.env.local` (for local testing) and **Vercel Dashboard → Settings → Environment Variables**.
3. Run `npm run seed` once to populate empty collections (`site_settings`, `projects`, `skills`, `process_steps`). Existing `/admin` edits are never overwritten.
4. `ActivityLog` automatically expires logs after **90 days** via a MongoDB TTL index, and `RateLimit` expires sliding windows automatically to keep Atlas M0 storage compact.

> If `MONGODB_URI` is omitted or unreachable, the public site seamlessly falls back to typed static seed data (`data/profile.ts`, `data/projects.ts`, `data/skills.ts`) with `"source": "fallback"` so visitors never hit a crash.

## Environment Variables

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `MONGODB_URI` | Server only | MongoDB Atlas connection string (`mongodb+srv://...`) |
| `ADMIN_EMAIL` | Server only | Admin sign-in email verified on `/api/admin/login` |
| `ADMIN_PASSWORD_HASH` | Server only | `bcryptjs` hash (`cost >= 12`) for `/admin` login |
| `JWT_SECRET` | Server only | `>= 32` char secret signing `HttpOnly` admin session cookies (`24h`) |
| `FRONTEND_URL` | Server | Canonical frontend URL (e.g. `https://varun-portfolio-ten-xi.vercel.app`) |

## Scripts

- `npm run dev` — Start local development server
- `npm run seed` — Idempotently seed empty MongoDB collections from static defaults
- `npm run lint` — Run Next.js ESLint check
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run build` — Build optimized production bundle
- `npm run start` — Start local production server

## Vercel Deployment

1. Merge `feat/mongodb-backend` into `main` and push to GitHub.
2. In **Vercel Dashboard → Project → Settings → Environment Variables**, set all 5 environment variables above for **Production**.
3. Ensure **Root Directory** points to `varun-portfolio` (or repo root) and trigger a **Redeploy** without build cache.
