-- 002_scores.sql

create table public.scores (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  score       int not null check (score >= 1 and score <= 45),
  played_on   date not null,
  created_at  timestamptz not null default now(),
  -- One score per user per date
  unique (user_id, played_on)
);

-- Index for fast user lookups
create index scores_user_id_played_on_idx on public.scores (user_id, played_on desc);

-- Enforce rolling 5: delete oldest when a 6th score is inserted
create or replace function public.enforce_rolling_five()
returns trigger language plpgsql security definer as $$
declare
  excess_count int;
begin
  select count(*) - 5 into excess_count
  from public.scores
  where user_id = new.user_id;

  if excess_count > 0 then
    delete from public.scores
    where id in (
      select id from public.scores
      where user_id = new.user_id
      order by played_on asc
      limit excess_count
    );
  end if;
  return new;
end;
$$;

create trigger after_score_insert
  after insert on public.scores
  for each row execute procedure public.enforce_rolling_five();

-- RLS
alter table public.scores enable row level security;

create policy "Users can manage own scores"
  on public.scores for all using (auth.uid() = user_id);

create policy "Admins can manage all scores"
  on public.scores for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
