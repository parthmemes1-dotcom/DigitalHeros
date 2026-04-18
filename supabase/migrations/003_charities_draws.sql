-- 003_charities.sql

create table public.charities (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  description      text,
  image_url        text,
  is_featured      boolean not null default false,
  upcoming_events  jsonb default '[]',
  created_at       timestamptz not null default now()
);

alter table public.charities enable row level security;

-- Everyone can read charities
create policy "Public charity read"
  on public.charities for select using (true);

-- Only admins can write
create policy "Admins can manage charities"
  on public.charities for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- FK from profiles
alter table public.profiles
  add constraint profiles_charity_id_fk
  foreign key (charity_id) references public.charities(id) on delete set null;

-- 004_draws.sql inline

create type draw_type_enum   as enum ('random', 'algorithmic');
create type draw_status_enum as enum ('draft', 'published');
create type match_tier_enum  as enum ('3', '4', '5', 'none');
create type payout_status_enum as enum ('pending', 'paid');

create table public.draws (
  id                uuid primary key default gen_random_uuid(),
  draw_date         date not null unique,
  drawn_numbers     int[] not null,
  draw_type         draw_type_enum not null default 'random',
  status            draw_status_enum not null default 'draft',
  prize_pool_total  numeric(10,2) not null default 0,
  jackpot_rollover  numeric(10,2) not null default 0,
  created_at        timestamptz not null default now()
);

alter table public.draws enable row level security;

-- Published draws are public
create policy "Published draws are public"
  on public.draws for select using (status = 'published');

-- Admins can do everything
create policy "Admins manage draws"
  on public.draws for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Draw entries (one per user per draw)
create table public.draw_entries (
  id             uuid primary key default gen_random_uuid(),
  draw_id        uuid not null references public.draws(id) on delete cascade,
  user_id        uuid not null references public.profiles(id) on delete cascade,
  user_scores    int[] not null,
  match_tier     match_tier_enum not null default 'none',
  prize_amount   numeric(10,2) not null default 0,
  payout_status  payout_status_enum not null default 'pending',
  proof_url      text,
  created_at     timestamptz not null default now(),
  unique (draw_id, user_id)
);

create index draw_entries_user_id_idx on public.draw_entries (user_id);
create index draw_entries_draw_id_idx on public.draw_entries (draw_id);

alter table public.draw_entries enable row level security;

create policy "Users can view own entries"
  on public.draw_entries for select using (auth.uid() = user_id);

create policy "Users can upload proof"
  on public.draw_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Admins manage all entries"
  on public.draw_entries for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
