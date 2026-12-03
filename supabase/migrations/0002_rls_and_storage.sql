-- 0002_rls_and_storage.sql
-- Strict Row Level Security (RLS) across every table and Storage bucket.
-- Anonymous users can ONLY read published & visible content.
-- All draft, revision, activity_log, and write operations require the single verified admin user.

grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on all tables in schema public to anon;

create or replace function public.is_cms_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    auth.role() = 'authenticated'
    and exists (
      select 1
      from public.admin_allowlist a
      where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

revoke all on function public.is_cms_admin() from public;
grant execute on function public.is_cms_admin() to anon, authenticated, service_role;

-- Admin allowlist: locked down completely (only service_role bypasses RLS)
alter table public.admin_allowlist enable row level security;

-- Admin-only tables: zero anonymous read or write access
alter table public.revisions enable row level security;
drop policy if exists "admin_all_revisions" on public.revisions;
create policy "admin_all_revisions" on public.revisions
  for all
  to authenticated
  using (public.is_cms_admin())
  with check (public.is_cms_admin());

alter table public.activity_log enable row level security;
drop policy if exists "admin_all_activity_log" on public.activity_log;
create policy "admin_all_activity_log" on public.activity_log
  for all
  to authenticated
  using (public.is_cms_admin())
  with check (public.is_cms_admin());

-- Media registry: public can read published media metadata; admin has full control
alter table public.media enable row level security;
drop policy if exists "anon_read_public_media" on public.media;
create policy "anon_read_public_media" on public.media
  for select
  to anon, authenticated
  using (is_public = true or public.is_cms_admin());

drop policy if exists "admin_write_media" on public.media;
create policy "admin_write_media" on public.media
  for all
  to authenticated
  using (public.is_cms_admin())
  with check (public.is_cms_admin());

-- CV registry: public can read active CV metadata; admin has full control
alter table public.cv_files enable row level security;
drop policy if exists "anon_read_active_cv" on public.cv_files;
create policy "anon_read_active_cv" on public.cv_files
  for select
  to anon, authenticated
  using (is_active = true or public.is_cms_admin());

drop policy if exists "admin_write_cv" on public.cv_files;
create policy "admin_write_cv" on public.cv_files
  for all
  to authenticated
  using (public.is_cms_admin())
  with check (public.is_cms_admin());

-- Uniform RLS policies for all draft/published content tables
do $$
declare
  tbl text;
begin
  for tbl in
    select unnest(array[
      'site_sections', 'nav_items', 'hero_stats', 'tools_bar_items',
      'about_facts', 'about_cards', 'stlc_steps', 'skill_groups', 'skills',
      'experiences', 'project_categories', 'projects', 'project_screenshots',
      'runner_scenarios', 'runner_log_lines', 'gallery_items', 'education',
      'certifications', 'languages', 'contact_cards', 'footer_links'
    ])
  loop
    execute format('alter table public.%I enable row level security;', tbl);

    execute format('drop policy if exists "public_read_published_%s" on public.%I;', tbl, tbl);
    execute format(
      'create policy "public_read_published_%s" on public.%I for select to anon, authenticated using (status = ''published'' and is_visible = true);',
      tbl, tbl
    );

    execute format('drop policy if exists "admin_all_%s" on public.%I;', tbl, tbl);
    execute format(
      'create policy "admin_all_%s" on public.%I for all to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());',
      tbl, tbl
    );
  end loop;
end;
$$;

-- Supabase Storage bucket 'media' (public read for served assets, admin-only write/delete)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760,
  array['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml', 'image/x-icon', 'application/pdf']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies on storage.objects for bucket 'media'
drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read" on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert" on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_cms_admin());

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update" on storage.objects
  for update
  to authenticated
  using (bucket_id = 'media' and public.is_cms_admin())
  with check (bucket_id = 'media' and public.is_cms_admin());

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete" on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'media' and public.is_cms_admin());
