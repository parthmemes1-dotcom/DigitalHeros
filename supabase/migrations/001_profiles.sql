-- 001_profiles.sql
-- Extends Supabase auth.users with app-level profile data

create type subscription_status_enum as enum ('active', 'inactive', 'lapsed');
create type subscription_plan_enum   as enum ('monthly', 'yearly');
create type user_role_enum           as enum ('user', 'admin');

create table public.profiles (
  id                    uuid primary key references auth.users(id) on delete cascade,
  full_name             text,
  charity_id            uuid,
  charity_pct           int not null default 10 check (charity_pct >= 10 and charity_pct <= 100),
  stripe_customer_id    text unique,
  subscription_status   subscription_status_enum not null default 'inactive',
  subscription_plan     subscription_plan_enum,
  subscription_renewal  timestamptz,
  role                  user_role_enum not null default 'user',
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- RLS
alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Admins can update all profiles"
  on public.profiles for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
