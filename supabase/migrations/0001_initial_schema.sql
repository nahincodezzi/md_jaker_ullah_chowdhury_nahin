-- 0001_initial_schema.sql
-- Complete relational schema for Nahin's SQA Portfolio & Hidden CMS
-- Supports strict draft/published workflow, revision snapshots, media/CV registry, and activity audit logs.

create extension if not exists pgcrypto;

-- Trigger function to automatically maintain updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Server-managed allowlist for single-admin email enforcement inside Postgres RLS
create table if not exists public.admin_allowlist (
  email text primary key,
  created_at timestamptz not null default now()
);

-- Media registry (images & sanitized SVGs stored in Supabase Storage bucket 'media')
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  storage_path text not null unique,
  public_url text not null,
  mime_type text not null,
  bytes integer not null check (bytes >= 0),
  width integer,
  height integer,
  alt_text text not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- CV PDF registry (exactly one active CV at a time)
create table if not exists public.cv_files (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  download_filename text not null,
  storage_path text not null unique,
  public_url text not null,
  bytes integer not null check (bytes >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_cv_files_single_active
  on public.cv_files (is_active)
  where is_active = true;

-- Singleton section headers, order, visibility, and section-specific JSON payloads
create table if not exists public.site_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null,
  eyebrow text not null default '',
  title_html text not null default '',
  subtitle text not null default '',
  section_order integer not null default 0,
  is_visible boolean not null default true,
  content_json jsonb not null default '{}'::jsonb,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (section_key, status)
);

-- Header navigation links
create table if not exists public.nav_items (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  href text not null,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Hero metric counters
create table if not exists public.hero_stats (
  id uuid primary key default gen_random_uuid(),
  value_text text not null,
  numeric_count integer,
  suffix text not null default '',
  label text not null,
  is_highlight boolean not null default false,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Testing toolkit bar chips
create table if not exists public.tools_bar_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon_key text not null default 'code',
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- About Quick Facts rows
create table if not exists public.about_facts (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  value text not null,
  href text,
  is_accent boolean not null default false,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- About 4 Competency cards
create table if not exists public.about_cards (
  id uuid primary key default gen_random_uuid(),
  icon_key text not null default 'shield',
  title text not null,
  description text not null,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- STLC Lifecycle stages
create table if not exists public.stlc_steps (
  id uuid primary key default gen_random_uuid(),
  step_number text not null,
  title text not null,
  summary text not null,
  detail_text text not null default '',
  artifacts_json jsonb not null default '[]'::jsonb,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Skill groups (4 cards)
create table if not exists public.skill_groups (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  icon_key text not null default 'file',
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (slug, status)
);

-- Individual skill chips inside groups
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.skill_groups(id) on delete cascade,
  name text not null,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Work experience roles
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  role_title text not null,
  company text not null,
  company_note text not null default '',
  location text not null default '',
  start_date text not null,
  end_date text not null default 'Present',
  is_current boolean not null default false,
  bullets_json jsonb not null default '[]'::jsonb,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Project filter categories
create table if not exists public.project_categories (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  label text not null,
  summary_label text not null default '',
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (key, status)
);

-- Projects (featured automation suites + standard cards + modal details)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  code text not null default 'PRJ',
  category_key text not null,
  title text not null,
  subtitle text not null,
  organization text not null default 'Codezzi (A SkyTech Venture)',
  badge_text text not null,
  badge_variant text not null default 'cyan' check (badge_variant in ('pass', 'cyan')),
  secondary_badge_text text,
  secondary_badge_variant text default 'cyan' check (secondary_badge_variant in ('pass', 'cyan')),
  is_featured boolean not null default false,
  bullets_json jsonb not null default '[]'::jsonb,
  cta_label text not null default 'View Test Details',
  external_url text,
  external_label text,
  terminal_title text,
  terminal_badge text,
  terminal_command text,
  terminal_rows_json jsonb not null default '[]'::jsonb,
  modal_overview text not null default '',
  modal_testing_json jsonb not null default '[]'::jsonb,
  modal_tools_json jsonb not null default '[]'::jsonb,
  modal_points_json jsonb not null default '[]'::jsonb,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (slug, status)
);

-- Project modal screenshots (ordered)
create table if not exists public.project_screenshots (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  media_id uuid not null references public.media(id) on delete restrict,
  caption text not null default '',
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Interactive Live QA Test Runner scenarios
create table if not exists public.runner_scenarios (
  id uuid primary key default gen_random_uuid(),
  suite_key text not null,
  tab_label text not null,
  command text not null,
  typing_speed_ms integer not null default 220 check (typing_speed_ms between 20 and 2000),
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (suite_key, status)
);

-- Interactive Test Runner log lines
create table if not exists public.runner_log_lines (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null references public.runner_scenarios(id) on delete cascade,
  line_type text not null default 'info' check (line_type in ('info', 'pass', 'fail', 'warn', 'highlight')),
  text text not null,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- QA Artifacts Gallery items (dark + optional light image)
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title_alt text not null,
  dark_media_id uuid not null references public.media(id) on delete restrict,
  light_media_id uuid references public.media(id) on delete restrict,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Education entries
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  degree text not null,
  institution text not null,
  result_badge text not null,
  badge_variant text not null default 'pass' check (badge_variant in ('pass', 'cyan')),
  year_label text not null default '',
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Certifications & Training
create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  issuer text not null default '',
  year_label text not null default '',
  credential_url text,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Languages
create table if not exists public.languages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  proficiency text not null,
  badge_variant text not null default 'pass' check (badge_variant in ('pass', 'cyan')),
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Contact cards
create table if not exists public.contact_cards (
  id uuid primary key default gen_random_uuid(),
  card_type text not null default 'custom' check (card_type in ('phone', 'email', 'github', 'location', 'custom')),
  label text not null,
  value text not null,
  href text,
  copy_value text,
  enable_copy boolean not null default false,
  status_badge text,
  is_external boolean not null default false,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Footer links
create table if not exists public.footer_links (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  href text not null,
  is_external boolean not null default false,
  is_cv_download boolean not null default false,
  position integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Publish revision snapshots (admin-only)
create table if not exists public.revisions (
  id uuid primary key default gen_random_uuid(),
  version_number integer not null,
  summary text not null default '',
  snapshot_json jsonb not null,
  published_by text not null,
  created_at timestamptz not null default now()
);

-- Admin security & CMS activity audit log (admin-only)
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  actor_email text,
  ip_address text,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Helpful read indexes for public static rendering
create index if not exists idx_site_sections_status_order on public.site_sections(status, section_order);
create index if not exists idx_projects_status_pos on public.projects(status, position);
create index if not exists idx_runner_lines_scenario on public.runner_log_lines(scenario_id, status, position);
create index if not exists idx_skills_group on public.skills(group_id, status, position);
create index if not exists idx_activity_log_created on public.activity_log(created_at desc);

-- Apply updated_at triggers across mutable tables
do $$
declare
  tbl text;
begin
  for tbl in
    select unnest(array[
      'media', 'cv_files', 'site_sections', 'nav_items', 'hero_stats',
      'tools_bar_items', 'about_facts', 'about_cards', 'stlc_steps',
      'skill_groups', 'skills', 'experiences', 'project_categories',
      'projects', 'project_screenshots', 'runner_scenarios', 'runner_log_lines',
      'gallery_items', 'education', 'certifications', 'languages',
      'contact_cards', 'footer_links'
    ])
  loop
    execute format('drop trigger if exists trg_%s_updated_at on public.%I;', tbl, tbl);
    execute format(
      'create trigger trg_%s_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl, tbl
    );
  end loop;
end;
$$;
