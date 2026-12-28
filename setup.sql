-- Globeardy scores. Run in Supabase (SQL editor). Safe to run again.
-- The public key can't read or write these tables. It can only call the functions at the bottom.
-- The game uses play_stats and submit_play. The older daily_stats and submit_daily are only for the version-1 branch.
-- Rankings are per day: every day starts from zero. Old games are kept in public.games but never ranked against.

create table if not exists public.games (
  id uuid primary key,
  player uuid not null,
  picks jsonb not null,
  score int not null,
  created_at timestamptz not null default now()
);
alter table public.games add column if not exists day date;
create index if not exists games_player_day on public.games (player, day);

-- Running count of scores after each round, per day, so ranking stays fast however many people play.
create table if not exists public.daily_tally (
  day date not null,
  round smallint not null,
  score int not null,
  n bigint not null default 0,
  primary key (day, round, score)
);

alter table public.games enable row level security;
alter table public.daily_tally enable row level security;
revoke all on public.games, public.daily_tally from anon, authenticated;

-- Works out the score after each of the six questions, and refuses anything the game wouldn't allow.
create or replace function public.game_totals(p_picks jsonb) returns int[]
language plpgsql immutable set search_path = '' as $$
declare total int := 0; totals int[] := '{}'; pick jsonb; tier int; bet int; good boolean;
begin
  if p_picks is null or jsonb_typeof(p_picks) <> 'array' or jsonb_array_length(p_picks) <> 6 then
    raise exception 'bad game' using errcode = '22023';
  end if;
  for i in 0..5 loop
    pick := p_picks -> i;
    if jsonb_typeof(pick) <> 'object' or jsonb_typeof(pick -> 'ok') is distinct from 'boolean' then
      raise exception 'bad pick' using errcode = '22023';
    end if;
    good := (pick ->> 'ok')::boolean;
    if i < 5 then
      if coalesce(pick ->> 't', '') !~ '^[0-4]$' then raise exception 'bad tile' using errcode = '22023'; end if;
      tier := (pick ->> 't')::int;
      -- a wrong answer pays nothing and costs nothing. A right $1,000 answer pays a $200 tailwind bonus.
      total := total + case when good then (tier + 1) * 200 + case when tier = 4 then 200 else 0 end else 0 end;
    else
      if coalesce(pick ->> 'bet', '') !~ '^[0-9]{1,4}$' then raise exception 'bad bet' using errcode = '22023'; end if;
      bet := (pick ->> 'bet')::int;
      if bet > total or bet % 100 <> 0 then raise exception 'bad bet' using errcode = '22023'; end if;
      total := total + case when good then bet else -bet end;
    end if;
    totals := totals || total;
  end loop;
  return totals;
end $$;

create or replace function public.daily_stats(p_day date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'games', coalesce((select sum(n) from public.daily_tally where day = p_day and round = 6), 0),
    'rounds', (select jsonb_agg(coalesce(
        (select jsonb_agg(jsonb_build_array(t.score, t.n) order by t.score) from public.daily_tally t where t.day = p_day and t.round = r), '[]'::jsonb) order by r)
      from generate_series(1, 6) r));
$$;

-- Stores a finished game and returns how everyone else did that day. Two games a day per player.
create or replace function public.submit_daily(p_game uuid, p_player uuid, p_day date, p_picks jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare before jsonb; totals int[]; added int; utc date := (now() at time zone 'utc')::date;
begin
  if p_game is null or p_player is null or p_day is null or p_day < utc - 2 or p_day > utc + 1 then
    raise exception 'bad game' using errcode = '22023';
  end if;
  totals := public.game_totals(p_picks);
  -- the last bet is capped at $1,000 (MAXBET in game.js), starting December 26, 2026
  if p_day >= date '2026-12-26' and abs(totals[6] - totals[5]) > 1000 then
    raise exception 'bad bet' using errcode = '22023';
  end if;
  before := public.daily_stats(p_day);
  if exists (select 1 from public.games g where g.id = p_game) then return before; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_player::text, 0));
  if (select count(*) from public.games g where g.player = p_player and g.day = p_day) >= 2 then
    raise exception 'two games a day' using errcode = '22023';
  end if;
  insert into public.games (id, player, picks, score, day) values (p_game, p_player, p_picks, totals[6], p_day) on conflict (id) do nothing;
  get diagnostics added = row_count;
  if added = 1 then
    insert into public.daily_tally as t (day, round, score, n)
      select p_day, i, totals[i], 1 from generate_series(1, 6) i
      on conflict (day, round, score) do update set n = t.n + 1;
  end if;
  return before;
end $$;

revoke all on function public.game_totals(jsonb) from public, anon, authenticated;
revoke all on function public.daily_stats(date) from public;
revoke all on function public.submit_daily(uuid, uuid, date, jsonb) from public;
grant execute on function public.daily_stats(date) to anon, authenticated;
grant execute on function public.submit_daily(uuid, uuid, date, jsonb) to anon, authenticated;

-- ---- the current game: one category a round, each amount used once, one game a day ----
create table if not exists public.plays (
  id uuid primary key,
  player uuid not null,
  day date not null,
  picks jsonb not null,
  score int not null,
  created_at timestamptz not null default now(),
  unique (player, day)
);
-- Running counts, so ranking stays fast however many people play: scores after each question, and how many got each question right.
create table if not exists public.play_tally (
  day date not null, round smallint not null, score int not null, n bigint not null default 0,
  primary key (day, round, score)
);
create table if not exists public.play_asked (
  day date not null, round smallint not null, tier smallint not null, n bigint not null default 0, ok bigint not null default 0,
  primary key (day, round, tier)
);
alter table public.plays enable row level security;
alter table public.play_tally enable row level security;
alter table public.play_asked enable row level security;
revoke all on public.plays, public.play_tally, public.play_asked from anon, authenticated;

-- Works out the score after each of the six questions, and refuses anything the game wouldn't allow.
create or replace function public.play_totals(p_picks jsonb) returns int[]
language plpgsql immutable set search_path = '' as $$
declare total int := 0; totals int[] := '{}'; used int[] := '{}'; cats int[] := '{}'; pick jsonb; tier int; cat int; bet int; good boolean;
begin
  if p_picks is null or jsonb_typeof(p_picks) <> 'array' or jsonb_array_length(p_picks) <> 6 then
    raise exception 'bad game' using errcode = '22023';
  end if;
  for i in 0..5 loop
    pick := p_picks -> i;
    if jsonb_typeof(pick) <> 'object' or jsonb_typeof(pick -> 'ok') is distinct from 'boolean' then
      raise exception 'bad pick' using errcode = '22023';
    end if;
    good := (pick ->> 'ok')::boolean;
    if i < 5 then
      if coalesce(pick ->> 't', '') !~ '^[0-4]$' then raise exception 'bad tile' using errcode = '22023'; end if;
      tier := (pick ->> 't')::int;
      if tier = any(used) then raise exception 'amount used twice' using errcode = '22023'; end if;
      used := used || tier;
      -- k is which of the day's 25 categories it was: five new ones to pick from each round.
      -- c is the same thing for games started when a day had five in all.
      if pick ? 'k' then
        if coalesce(pick ->> 'k', '') !~ '^[0-9]{1,2}$' or (pick ->> 'k')::int / 5 <> i then raise exception 'bad category' using errcode = '22023'; end if;
      else
        if coalesce(pick ->> 'c', (i)::text) !~ '^[0-4]$' then raise exception 'bad category' using errcode = '22023'; end if;
        cat := coalesce(pick ->> 'c', (i)::text)::int;
        if cat = any(cats) then raise exception 'category used twice' using errcode = '22023'; end if;
        cats := cats || cat;
      end if;
      if good then total := total + (tier + 1) * 200; end if;
    else
      if coalesce(pick ->> 'bet', '') !~ '^[0-9]{1,4}$' then raise exception 'bad bet' using errcode = '22023'; end if;
      bet := (pick ->> 'bet')::int;
      if bet > least(total, 1000) or bet % 100 <> 0 then raise exception 'bad bet' using errcode = '22023'; end if;
      total := total + case when good then bet else -bet end;
    end if;
    totals := totals || total;
  end loop;
  return totals;
end $$;

create or replace function public.play_stats(p_day date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'games', coalesce((select sum(n) from public.play_tally where day = p_day and round = 6), 0),
    'rounds', (select jsonb_agg(coalesce(
        (select jsonb_agg(jsonb_build_array(t.score, t.n) order by t.score) from public.play_tally t where t.day = p_day and t.round = r), '[]'::jsonb) order by r)
      from generate_series(1, 6) r),
    'asked', coalesce((select jsonb_agg(jsonb_build_array(a.round, a.tier, a.n, a.ok) order by a.round, a.tier) from public.play_asked a where a.day = p_day), '[]'::jsonb));
$$;

-- Stores a finished game and returns how everyone else did that day. One game a day per player.
create or replace function public.submit_play(p_game uuid, p_player uuid, p_day date, p_picks jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare before jsonb; totals int[]; added int; utc date := (now() at time zone 'utc')::date;
begin
  if p_game is null or p_player is null or p_day is null or p_day < utc - 2 or p_day > utc + 1 then
    raise exception 'bad game' using errcode = '22023';
  end if;
  totals := public.play_totals(p_picks);
  before := public.play_stats(p_day);
  if exists (select 1 from public.plays g where g.id = p_game) then return before; end if;
  insert into public.plays (id, player, day, picks, score) values (p_game, p_player, p_day, p_picks, totals[6]) on conflict do nothing;
  get diagnostics added = row_count;
  if added = 0 then raise exception 'one game a day' using errcode = '22023'; end if;
  insert into public.play_tally as t (day, round, score, n)
    select p_day, i, totals[i], 1 from generate_series(1, 6) i
    on conflict (day, round, score) do update set n = t.n + 1;
  insert into public.play_asked as a (day, round, tier, n, ok)
    select p_day, case when i < 6 then coalesce((p_picks -> (i - 1) ->> 'k')::int + 10, (p_picks -> (i - 1) ->> 'c')::int + 1, i) else 6 end, case when i < 6 then (p_picks -> (i - 1) ->> 't')::int else 0 end, 1, case when (p_picks -> (i - 1) ->> 'ok')::boolean then 1 else 0 end from generate_series(1, 6) i
    on conflict (day, round, tier) do update set n = a.n + 1, ok = a.ok + excluded.ok;
  return before;
end $$;

revoke all on function public.play_totals(jsonb), public.play_stats(date), public.submit_play(uuid, uuid, date, jsonb) from public, anon, authenticated;
grant execute on function public.play_stats(date), public.submit_play(uuid, uuid, date, jsonb) to anon, authenticated;

-- Every finished game so far, all days together. Used until enough people have played today.
create or replace function public.play_stats_all() returns jsonb
language sql stable security definer set search_path = '' as $$
  with t as (select round, score, sum(n) as n from public.play_tally group by round, score)
  select jsonb_build_object(
    'games', coalesce((select sum(n) from t where round = 6), 0),
    'rounds', (select jsonb_agg(coalesce(
        (select jsonb_agg(jsonb_build_array(t.score, t.n) order by t.score) from t where t.round = r), '[]'::jsonb) order by r)
      from generate_series(1, 6) r),
    'asked', '[]'::jsonb);
$$;
revoke all on function public.play_stats_all() from public, anon, authenticated;
grant execute on function public.play_stats_all() to anon, authenticated;
