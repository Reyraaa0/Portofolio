-- ============================================================================
-- Reyra Dark-Tech Portfolio — Supabase Database & Storage Schema
-- Jalankan script ini di Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ============================================================================

-- 1. Enable UUID extension
create extension if not exists "pgcrypto";

-- 2. Profiles table (single-row or multi-profile config)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null default 'main',
  name text not null default 'Reyra',
  role_title text not null default 'Tech Enthusiast & Systems Builder',
  tagline text not null default 'Architecting resilient software, cloud systems, and interactive digital experiences.',
  bio text not null default 'Passionate technologist focused on modern web engineering, cloud infrastructure, cybersecurity, and continuous community learning.',
  avatar_url text,
  location text default 'Indonesia',
  email text,
  github_url text,
  linkedin_url text,
  instagram_url text,
  skills jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Certificates table (Sertifikat)
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  category text not null default 'Engineering',
  issued_date date,
  credential_id text,
  credential_url text,
  image_url text,
  description text,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Activities table (Foto-Foto Kegiatan)
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Event',
  event_date date,
  location text,
  description text,
  image_url text not null,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 5. Projects table (Featured Tech Projects)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  tech_stack text[] not null default '{}',
  repo_url text,
  live_url text,
  image_url text,
  status text not null default 'Active',
  created_at timestamptz not null default now()
);

-- 6. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.certificates enable row level security;
alter table public.activities enable row level security;
alter table public.projects enable row level security;

-- Public Read Policies (anyone visiting the portfolio can view)
drop policy if exists "Public read profiles" on public.profiles;
create policy "Public read profiles" on public.profiles
  for select using (true);

drop policy if exists "Public read certificates" on public.certificates;
create policy "Public read certificates" on public.certificates
  for select using (true);

drop policy if exists "Public read activities" on public.activities;
create policy "Public read activities" on public.activities
  for select using (true);

drop policy if exists "Public read projects" on public.projects;
create policy "Public read projects" on public.projects
  for select using (true);

-- Write Policies (mendukung admin console langsung tanpa login email/GitHub)
drop policy if exists "Auth write profiles" on public.profiles;
create policy "Auth write profiles" on public.profiles
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Auth write certificates" on public.certificates;
create policy "Auth write certificates" on public.certificates
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Auth write activities" on public.activities;
create policy "Auth write activities" on public.activities
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Auth write projects" on public.projects;
create policy "Auth write projects" on public.projects
  for all to anon, authenticated using (true) with check (true);

-- 7. Storage Bucket for Certificate & Activity Photos
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read portfolio-media" on storage.objects;
create policy "Public read portfolio-media" on storage.objects
  for select using (bucket_id = 'portfolio-media');

drop policy if exists "Auth upload portfolio-media" on storage.objects;
create policy "Auth upload portfolio-media" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'portfolio-media');

drop policy if exists "Auth update portfolio-media" on storage.objects;
create policy "Auth update portfolio-media" on storage.objects
  for update to anon, authenticated using (bucket_id = 'portfolio-media');

drop policy if exists "Auth delete portfolio-media" on storage.objects;
create policy "Auth delete portfolio-media" on storage.objects
  for delete to anon, authenticated using (bucket_id = 'portfolio-media');

-- 8. Seed initial profile row if empty
insert into public.profiles (slug, name, role_title, tagline, bio, location, skills)
values (
  'main',
  'Reyra',
  'Full-Stack Developer & Cloud Enthusiast',
  'Building dark-mode systems, high-craft interfaces, and scalable cloud architecture.',
  E'A technology enthusiast who is passionate about exploring the digital world, learning new technologies, and turning ideas into innovative solutions. I have a strong interest in Information Technology, networking, and software development.\n\nI believe that technology is more than just innovation; it''s about creating possibilities, solving problems, and making a meaningful impact.',
  'Indonesia',
  '["Git", "Figma", "HTML", "CSS", "PHP", "JavaScript", "Supabase", "MySQL"]'::jsonb
)
on conflict (slug) do nothing;

