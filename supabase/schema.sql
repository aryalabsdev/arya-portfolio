-- Arya Parekh portfolio — Supabase schema
-- Run this once in Supabase Dashboard → SQL Editor.
--
-- After it succeeds:
--   1. Authentication → Providers → Email: keep Email enabled, turn OFF
--      "Allow new users to sign up" (only your pre-created admin may sign in).
--   2. Authentication → Users → Add user: create your admin email.
--   3. Run the "Admins" statement at the bottom with your email.
--   4. Authentication → URL Configuration: set the Site URL and add
--      https://your-domain/admin and http://localhost:5173/admin as redirects.
--
-- The anon key is public by design. Row Level Security below is the boundary.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Shared timestamp trigger
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin allow-list
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row"
  on public.admins for select to authenticated
  using (user_id = auth.uid());

-- security definer so storage policies can also use this check.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Editable site content (one JSON row; merged over the built-in defaults)
-- ---------------------------------------------------------------------------
create table if not exists public.site_content (
  id text primary key default 'main',
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint site_content_single_row check (id = 'main'),
  constraint site_content_is_object check (jsonb_typeof(content) = 'object')
);

insert into public.site_content (id, content)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;

alter table public.site_content enable row level security;

drop policy if exists "site content is public" on public.site_content;
create policy "site content is public"
  on public.site_content for select
  using (true);

drop policy if exists "admin inserts site content" on public.site_content;
create policy "admin inserts site content"
  on public.site_content for insert to authenticated
  with check (public.is_admin());

drop policy if exists "admin updates site content" on public.site_content;
create policy "admin updates site content"
  on public.site_content for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists site_content_touch on public.site_content;
create trigger site_content_touch
  before update on public.site_content
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Projects
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 160),
  short_description text not null default '',
  full_description text not null default '',
  category text not null default '',
  status text not null default 'completed-study'
    check (status in ('completed-study', 'live', 'in-progress', 'coming-soon')),
  status_label text not null default '',
  live_url text,
  github_url text,
  technologies text[] not null default '{}',
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  thumbnail_url text,
  gallery jsonb not null default '[]'::jsonb,
  video_url text,
  completion_date text,
  case_study jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_gallery_is_array check (jsonb_typeof(gallery) = 'array'),
  constraint projects_case_study_is_object check (jsonb_typeof(case_study) = 'object')
);

create index if not exists projects_sort_idx
  on public.projects (sort_order, created_at);

alter table public.projects enable row level security;

drop policy if exists "published projects are public" on public.projects;
create policy "published projects are public"
  on public.projects for select
  using (published or public.is_admin());

drop policy if exists "admin inserts projects" on public.projects;
create policy "admin inserts projects"
  on public.projects for insert to authenticated
  with check (public.is_admin());

drop policy if exists "admin updates projects" on public.projects;
create policy "admin updates projects"
  on public.projects for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin deletes projects" on public.projects;
create policy "admin deletes projects"
  on public.projects for delete to authenticated
  using (public.is_admin());

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch
  before update on public.projects
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Contact messages
-- ---------------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null
    check (
      char_length(email) between 3 and 254
      and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    ),
  subject text check (subject is null or char_length(subject) <= 160),
  message text not null check (char_length(message) between 1 and 5000),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists messages_created_at_idx
  on public.messages (created_at desc);

alter table public.messages enable row level security;

-- Anonymous visitors may only add an unread message.
drop policy if exists "anyone can send a message" on public.messages;
create policy "anyone can send a message"
  on public.messages for insert to anon, authenticated
  with check (read = false);

drop policy if exists "admin reads messages" on public.messages;
create policy "admin reads messages"
  on public.messages for select to authenticated
  using (public.is_admin());

drop policy if exists "admin updates messages" on public.messages;
create policy "admin updates messages"
  on public.messages for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin deletes messages" on public.messages;
create policy "admin deletes messages"
  on public.messages for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage bucket for project images
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('project-media', 'project-media', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "project media is public" on storage.objects;
create policy "project media is public"
  on storage.objects for select
  using (bucket_id = 'project-media');

drop policy if exists "admin uploads project media" on storage.objects;
create policy "admin uploads project media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'project-media' and public.is_admin());

drop policy if exists "admin updates project media" on storage.objects;
create policy "admin updates project media"
  on storage.objects for update to authenticated
  using (bucket_id = 'project-media' and public.is_admin())
  with check (bucket_id = 'project-media' and public.is_admin());

drop policy if exists "admin deletes project media" on storage.objects;
create policy "admin deletes project media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'project-media' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Table privileges
--
-- RLS decides which rows are visible or writable. These grants only make the
-- tables reachable through the Data API; they do not bypass any policy. They
-- also make the schema independent of a project's default grant settings.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.site_content to anon, authenticated;
grant select on public.projects to anon, authenticated;
grant insert on public.messages to anon, authenticated;

grant select, insert, update on public.site_content to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, update, delete on public.messages to authenticated;
grant select on public.admins to authenticated;

-- ---------------------------------------------------------------------------
-- After creating your admin user, run this with your own email:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com'
--   on conflict do nothing;
--
-- Verify:
--
--   select a.user_id, u.email from public.admins a join auth.users u on u.id = a.user_id;
-- ---------------------------------------------------------------------------
