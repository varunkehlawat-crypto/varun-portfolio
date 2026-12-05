# Varun Kehlawat — Developer Portfolio

Personal portfolio website for **Varun Kehlawat**, Full-Stack Developer and BCA (AI & Data Science) student at K.R. Mangalam University (2025–2028), based in Delhi.

Live site: [https://varun-portfolio-indol.vercel.app](https://varun-portfolio-indol.vercel.app)

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript (strict mode)
- **Styling:** Tailwind CSS 3.4, CSS custom properties, `next/font` (Inter, Space Grotesk, JetBrains Mono)
- **3D & Motion:** Three.js (dynamically imported with lightweight mobile/reduced-motion fallback), Motion (`motion/react`)
- **Backend & Storage:** Next.js Route Handlers, optional Supabase (`@supabase/supabase-js`) for contact messages and CMS overrides
- **Admin Auth:** JWT (`jsonwebtoken`) + `bcryptjs` password hash in HttpOnly, Secure, SameSite=Strict cookies with rate limiting

## Project Structure

```text
app/                    # Next.js App Router pages, metadata, OG image, sitemap, robots, API routes
  admin/                # Private admin sign-in & dashboard (noindex, nofollow)
  api/                  # Route handlers (contact, github, portfolio, admin auth)
backend/                # Server-side route logic, auth helpers, rate limiter, static fallback
data/                   # Typed portfolio data (profile.ts, projects.ts, skills.ts)
frontend/               # UI components, 3D scene, local SVG tech icons, global styles
public/                 # Static assets (favicon, icon, resume.pdf)
```

## Getting Started

1. **Install dependencies**
   ```bash
   npm ci
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in values (all are optional for local viewing of the public portfolio; `ADMIN_PASSWORD_HASH` and `JWT_SECRET` are required for `/admin`):
   ```bash
   cp .env.example .env.local
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

See [`.env.example`](./.env.example):

| Variable | Required | Description |
| --- | --- | --- |
| `ADMIN_PASSWORD_HASH` | For `/admin` | bcrypt hash of the admin password |
| `JWT_SECRET` | For `/admin` | Long random secret used to sign admin session JWTs |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Supabase project URL for persistent contact messages / CMS |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Supabase service role key (server-side only) |

## Scripts

- `npm run dev` — Start local development server
- `npm run lint` — Run ESLint checks
- `npm run typecheck` — Run TypeScript compiler check (`tsc --noEmit`)
- `npm run build` — Run production build (includes strict lint and type checks)
- `npm run start` — Start production server locally

## 3D Background (Neural Orbit)

The fixed background canvas (`frontend/components/three/`) renders a glowing Fresnel core connected to the technologies in `data/skills.ts` (`PRIMARY_SKILLS`) and highlights matching nodes when hovering, focusing, or tapping cards in `data/projects.ts`.

- **Tuning:** Edit `frontend/components/three/scene.config.ts` (colors, orbit speeds, particle budgets, camera keyframes, DPR caps, FPS thresholds).
- **Quality Tiers:**
  - **Tier A** (desktop): 2,500 particles, DPR up to 2.0, antialiasing on.
  - **Tier B** (mobile / mid-range / stepped down): 800 particles, DPR 1.0–1.5, delayed idle mount.
  - **Tier C** (`prefers-reduced-motion`, `Save-Data`, no WebGL, or context lost): static CSS gradient poster only.
- **Query Params for Testing:**
  - `?tier=a`, `?tier=b`, or `?tier=c` — force a specific quality tier.
  - `?debug3d=1` — expose `window.__NEURAL_ORBIT__` (`renderer`, `scene`, `tier()`) for inspecting draw calls, triangles, and memory.

## Deployment (Vercel)

1. Push changes to GitHub and connect the repository in Vercel.
2. Add the environment variables from `.env.example` in **Project Settings → Environment Variables**.
3. Replace `public/resume.pdf` with your final resume before deploying.
4. Every push to `main` triggers an automatic production build and deployment.
