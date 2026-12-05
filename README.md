# Varun Kehlawat — Developer Portfolio

Full-stack developer portfolio built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Three.js**, **Motion**, and **Supabase PostgreSQL**.

Live site: [https://varun-portfolio-indol.vercel.app](https://varun-portfolio-indol.vercel.app)

## Features

- **Dark Editorial + Frosted Glass UI:** `Instrument Serif`, `Inter`, and `JetBrains Mono` typography on an obsidian-and-ember palette with `prefers-reduced-motion` support and WCAG AA contrast.
- **Single-Draw-Call 3D Particle Backdrop:** Lazy-loaded WebGL particle morphing scene tied smoothly to scroll sections and interactive capability selection, with graceful 2D fallback.
- **Interactive 3D Project Showcase:** Angled `-32deg` 3D card deck (`ProjectCardDeck3D`) with sandboxed live preview iframes, mobile stack mode, keyboard navigation, and Expanded Live Preview Modal.
- **Database-Backed Admin Dashboard (`/admin`):** Hidden (`noindex`) administrative workspace featuring KPI & Activity Telemetry (`Overview`), Live Copy & 3D Settings (`Site Content & 3D`), Full Projects CRUD (`Projects Manager`), Skills & Process editing, and Contact Inbox management backed by Supabase PostgreSQL (with automatic typed fallback data when Supabase env vars are absent).

## Tech Stack

- **Framework:** Next.js 14.2.35 (App Router), React 18, TypeScript (strict)
- **Styling & Motion:** Tailwind CSS 3.4, Motion (`motion/react`), Lucide Icons
- **3D & Previews:** Three.js (`THREE.Points` single-draw-call shaders), sandboxed live project iframes
- **Backend & Database:** Next.js Route Handlers, Supabase PostgreSQL (`@supabase/supabase-js`), `bcryptjs`, `jsonwebtoken`

## Local Setup

```powershell
# 1. Install dependencies
npm install

# 2. Copy environment template and fill in values
Copy-Item .env.example .env.local

# 3. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database Setup (Supabase PostgreSQL)

Vercel production functions run on a read-only filesystem, so live content edits, contact inquiries, and activity telemetry persist to Supabase PostgreSQL:

1. Create a Supabase project.
2. Open **SQL Editor** in the Supabase dashboard and run [supabase/schema.sql](supabase/schema.sql).
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` (for local testing) and Vercel **Project Settings -> Environment Variables**.

> If Supabase variables are omitted locally, the portfolio seamlessly falls back to static seed data (`data/profile.ts`, `data/projects.ts`, `data/skills.ts`) and an in-memory store so the site never crashes.

## Environment Variables

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `ADMIN_PASSWORD_HASH` | Server only | `bcryptjs` hash (`cost >= 12`) for `/admin` login |
| `JWT_SECRET` | Server only | `>= 32` byte random hex secret signing `HttpOnly` admin session cookies |
| `NEXT_PUBLIC_SUPABASE_URL` | Public + Server | Supabase project URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public + Server | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Supabase service-role key for server-side Admin CMS, Contact, and Activity writes |

## Scripts

- `npm run dev` — Start local development server
- `npm run lint` — Run Next.js ESLint check
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run build` — Build optimized production bundle
- `npm run start` — Start local production server

## Vercel Deployment

1. Push your branch to GitHub and merge into `main`.
2. In Vercel, set all 5 environment variables listed above under **Project Settings -> Environment Variables**.
3. Ensure **Root Directory** points to `varun-portfolio` (if deploying from the parent repository folder) or deploy the `varun-portfolio` root directly; Vercel automatically runs `npm run build`.
