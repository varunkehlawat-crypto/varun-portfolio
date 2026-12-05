-- Portfolio CMS & Telemetry Schema for Supabase PostgreSQL
-- Run once in Supabase Dashboard -> SQL Editor. Safe to re-run (idempotent).

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  eyebrow text not null,
  headline text not null,
  subheadline text not null,
  availability_enabled boolean not null default true,
  availability_label text not null,
  manifesto_text text not null,
  email text not null,
  github_url text not null,
  linkedin_url text not null,
  resume_url text not null default '/resume.pdf',
  show_resume_link boolean not null default false,
  enable_preloader boolean not null default true,
  particle_density text not null default 'balanced' check (particle_density in ('low', 'balanced', 'high')),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  slug text unique not null,
  title text not null,
  summary text not null,
  problem text not null,
  role text not null,
  tech_stack jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  live_url text,
  repo_url text,
  backend_repo_url text,
  screenshot_url text,
  preview_mode text not null default 'iframe' check (preview_mode in ('iframe', 'screenshot')),
  color text not null default '#E8552E',
  icon_name text not null default 'globe',
  featured boolean not null default true,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id text primary key,
  name text not null,
  icon_key text not null,
  color text not null default '#E8552E',
  category text not null check (category in ('primary', 'familiar')),
  evidence text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.process_steps (
  id text primary key,
  code text not null,
  title text not null,
  detail text not null,
  deliverable text not null,
  icon_name text not null default 'compass' check (icon_name in ('compass', 'layout', 'sparkles', 'rocket')),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id text primary key,
  name text not null,
  email text not null,
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'read', 'replied', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id text primary key,
  category text not null check (category in ('visitor', 'message', 'admin')),
  event_type text not null,
  path text,
  device_type text,
  target text,
  detail text,
  created_at timestamptz not null default now()
);

create index if not exists idx_projects_sort_order on public.projects (sort_order asc, created_at asc);
create index if not exists idx_skills_sort_order on public.skills (sort_order asc);
create index if not exists idx_process_steps_sort_order on public.process_steps (sort_order asc);
create index if not exists idx_contact_messages_created_at on public.contact_messages (created_at desc);
create index if not exists idx_activity_logs_created_at on public.activity_logs (created_at desc);
create index if not exists idx_activity_logs_category on public.activity_logs (category, created_at desc);

-- Row Level Security (RLS)
alter table public.site_settings enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.process_steps enable row level security;
alter table public.contact_messages enable row level security;
alter table public.activity_logs enable row level security;

-- Public read-only access for published portfolio data (re-creatable safely)
drop policy if exists "Public can read site_settings" on public.site_settings;
create policy "Public can read site_settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Public can read skills" on public.skills;
create policy "Public can read skills"
  on public.skills for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read process_steps" on public.process_steps;
create policy "Public can read process_steps"
  on public.process_steps for select
  to anon, authenticated
  using (true);

-- Note: contact_messages and activity_logs intentionally have zero public/anon RLS policies.
-- Server-side Next.js API routes insert and manage them using SUPABASE_SERVICE_ROLE_KEY after validation,
-- rate limiting, and (for reads/updates/deletes) verified admin session authentication.
