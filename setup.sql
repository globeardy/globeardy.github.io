-- Globeardy scores. Run once in Supabase (SQL editor). Safe to run again.
-- The public key can't read or write these tables. It can only call the two functions at the bottom.

create table if not exists public.games (
  id uuid primary key,
  player uuid not null,
  picks jsonb not null,
  score int not null,
  created_at timestamptz not null default now()
);
create index if not exists games_player_time on public.games (player, created_at);

-- Running count of scores after each round, so ranking stays fast however many people play.
create table if not exists public.tally (
  round smallint not null,
  score int not null,
  n bigint not null default 0,
  primary key (round, score)
);

alter table public.games enable row level security;
alter table public.tally enable row level security;
revoke all on public.games, public.tally from anon, authenticated;

create or replace function public.world_stats() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'games', coalesce((select sum(n) from public.tally where round = 6), 0),
    'rounds', (select jsonb_agg(coalesce(
        (select jsonb_agg(jsonb_build_array(t.score, t.n) order by t.score) from public.tally t where t.round = r), '[]'::jsonb) order by r)
      from generate_series(1, 6) r));
$$;

-- Takes what the player picked, works the score out here, stores it, and returns how everyone else did.
create or replace function public.submit_game(p_game uuid, p_player uuid, p_picks jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  before jsonb; total int := 0; totals int[] := '{}'; pick jsonb; tier int; bet int; good boolean; added int;
begin
  if p_game is null or p_player is null or p_picks is null or jsonb_typeof(p_picks) <> 'array' or jsonb_array_length(p_picks) <> 6 then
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
      total := total + case when good then 1 else -1 end * (tier + 1) * 200;
    else
      if coalesce(pick ->> 'bet', '') !~ '^[0-9]{1,4}$' then raise exception 'bad bet' using errcode = '22023'; end if;
      bet := (pick ->> 'bet')::int;
      if bet > greatest(total, 0) or bet % 100 <> 0 then raise exception 'bad bet' using errcode = '22023'; end if;
      if total < 0 then
        if good then total := 0; end if;
      else
        total := total + case when good then bet else -bet end;
      end if;
    end if;
    totals := totals || total;
  end loop;

  if (select count(*) from public.games g where g.player = p_player and g.created_at > now() - interval '1 hour') >= 60 then
    raise exception 'slow down' using errcode = '22023';
  end if;

  before := public.world_stats();
  insert into public.games (id, player, picks, score) values (p_game, p_player, p_picks, total) on conflict (id) do nothing;
  get diagnostics added = row_count;
  if added = 1 then
    insert into public.tally as t (round, score, n)
      select i, totals[i], 1 from generate_series(1, 6) i
      on conflict (round, score) do update set n = t.n + 1;
  end if;
  return before;
end $$;

revoke all on function public.world_stats() from public;
revoke all on function public.submit_game(uuid, uuid, jsonb) from public;
grant execute on function public.world_stats() to anon, authenticated;
grant execute on function public.submit_game(uuid, uuid, jsonb) to anon, authenticated;
