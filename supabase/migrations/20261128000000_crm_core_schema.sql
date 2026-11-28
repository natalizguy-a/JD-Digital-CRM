-- JD Digital CRM: profiles with roles, leads, activities, campaigns, social posts.
-- Every row belongs to one user (owner_id) and RLS keeps it private.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'user' check (role in ('user','super_admin')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "update own name" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- users can never change their own role through the API
create or replace function public.prevent_role_change() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.role is distinct from old.role and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' and current_user not in ('postgres','supabase_admin') then
    raise exception 'role cannot be changed by the user';
  end if;
  return new;
end $$;
create trigger profiles_role_guard before update on public.profiles for each row execute function public.prevent_role_change();

-- a profile row is created for every new user
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name) values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  organization text not null,
  segment text not null default 'local-business' check (segment in ('hiring-now','startup-tech','camp','after-care','private-school','local-business','other')),
  city text, address text, website text, phone text, source text, need_signal text,
  score int check (score between 0 and 10),
  contact_name text, contact_title text, contact_email text, contact_url text,
  stage text not null default 'new' check (stage in ('new','researched','contacted','conversation','proposal','won','lost')),
  offer text, value_usd numeric(10,2), next_step text, next_step_date date, notes text, osm_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_owner_idx on public.leads(owner_id);
create index leads_stage_idx on public.leads(owner_id, stage);
create unique index leads_owner_osm_uidx on public.leads(owner_id, osm_id) where osm_id is not null;

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete cascade,
  kind text not null check (kind in ('call','email','linkedin','meeting','note','proposal')),
  summary text not null,
  happened_at timestamptz not null default now(),
  follow_up_date date,
  created_at timestamptz not null default now()
);
create index activities_owner_idx on public.activities(owner_id);
create index activities_lead_idx on public.activities(lead_id);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  name text not null,
  channel text not null check (channel in ('google-ads','meta-ads','organic-social','email','seo','other')),
  status text not null default 'planned' check (status in ('planned','live','paused','done')),
  start_date date, end_date date, budget_usd numeric(10,2), spend_usd numeric(10,2) default 0, leads_count int default 0, notes text,
  created_at timestamptz not null default now()
);
create index campaigns_owner_idx on public.campaigns(owner_id);
create index campaigns_lead_idx on public.campaigns(lead_id);

create table public.social_posts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  platform text not null check (platform in ('linkedin','instagram','facebook','tiktok','google-business','x')),
  publish_date date, topic text not null, caption text,
  status text not null default 'idea' check (status in ('idea','draft','scheduled','published')),
  created_at timestamptz not null default now()
);
create index social_owner_idx on public.social_posts(owner_id);
create index social_lead_idx on public.social_posts(lead_id);

do $$
declare t text;
begin
  foreach t in array array['leads','activities','campaigns','social_posts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own rows select" on public.%I for select to authenticated using ((select auth.uid()) = owner_id)', t);
    execute format('create policy "own rows insert" on public.%I for insert to authenticated with check ((select auth.uid()) = owner_id)', t);
    execute format('create policy "own rows update" on public.%I for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id)', t);
    execute format('create policy "own rows delete" on public.%I for delete to authenticated using ((select auth.uid()) = owner_id)', t);
  end loop;
end $$;

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger leads_touch before update on public.leads for each row execute function public.touch_updated_at();

-- trigger functions are not callable through the API
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.prevent_role_change() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
