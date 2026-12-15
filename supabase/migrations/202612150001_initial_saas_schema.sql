-- Creator Business Hub: tenant-safe SaaS schema
-- Apply in Supabase SQL Editor or through Supabase migrations.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Moj radni prostor',
  owner_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_memberships (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create index if not exists workspace_memberships_user_id_idx
  on public.workspace_memberships(user_id);

create table if not exists public.workspace_data (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  schema_version integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_settings (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  brand_name text,
  logo_url text,
  theme jsonb not null default '{}'::jsonb,
  preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null unique references public.workspaces(id) on delete cascade,
  provider text,
  provider_customer_id text,
  provider_subscription_id text unique,
  plan_code text,
  status text not null default 'inactive'
    check (status in ('inactive', 'trialing', 'active', 'past_due', 'canceled', 'expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create or replace function public.is_workspace_member(target_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_memberships wm
    where wm.workspace_id = target_workspace_id
      and wm.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_workspace_member(uuid) from public;
grant execute on function public.is_workspace_member(uuid) to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_workspace_id uuid;
  requested_name text;
begin
  requested_name := nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '');
  insert into public.profiles (id, display_name)
  values (new.id, requested_name)
  on conflict (id) do nothing;

  insert into public.workspaces (name, owner_id)
  values (
    coalesce(nullif(requested_name, ''), 'Moj radni prostor'),
    new.id
  )
  returning id into new_workspace_id;

  insert into public.workspace_memberships (workspace_id, user_id, role)
  values (new_workspace_id, new.id, 'owner');

  insert into public.workspace_data (workspace_id, data)
  values (new_workspace_id, '{}'::jsonb);

  insert into public.workspace_settings (workspace_id)
  values (new_workspace_id);

  insert into public.subscriptions (workspace_id, status)
  values (new_workspace_id, 'inactive');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_creator_hub on auth.users;
create trigger on_auth_user_created_creator_hub
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_memberships enable row level security;
alter table public.workspace_data enable row level security;
alter table public.workspace_settings enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists "profiles_select_self" on public.profiles;
create policy "profiles_select_self" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "workspaces_select_members" on public.workspaces;
create policy "workspaces_select_members" on public.workspaces
  for select to authenticated using (public.is_workspace_member(id));
drop policy if exists "workspaces_update_owner" on public.workspaces;
create policy "workspaces_update_owner" on public.workspaces
  for update to authenticated using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "memberships_select_same_workspace" on public.workspace_memberships;
create policy "memberships_select_same_workspace" on public.workspace_memberships
  for select to authenticated using (public.is_workspace_member(workspace_id));

drop policy if exists "workspace_data_select_members" on public.workspace_data;
create policy "workspace_data_select_members" on public.workspace_data
  for select to authenticated using (public.is_workspace_member(workspace_id));
drop policy if exists "workspace_data_insert_members" on public.workspace_data;
create policy "workspace_data_insert_members" on public.workspace_data
  for insert to authenticated with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace_data_update_members" on public.workspace_data;
create policy "workspace_data_update_members" on public.workspace_data
  for update to authenticated using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "workspace_settings_select_members" on public.workspace_settings;
create policy "workspace_settings_select_members" on public.workspace_settings
  for select to authenticated using (public.is_workspace_member(workspace_id));
drop policy if exists "workspace_settings_insert_members" on public.workspace_settings;
create policy "workspace_settings_insert_members" on public.workspace_settings
  for insert to authenticated with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace_settings_update_members" on public.workspace_settings;
create policy "workspace_settings_update_members" on public.workspace_settings
  for update to authenticated using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "subscriptions_select_workspace_members" on public.subscriptions;
create policy "subscriptions_select_workspace_members" on public.subscriptions
  for select to authenticated using (public.is_workspace_member(workspace_id));

-- No authenticated INSERT/UPDATE/DELETE policy for subscriptions:
-- only trusted server-side payment/webhook code using the service role may change entitlements.
