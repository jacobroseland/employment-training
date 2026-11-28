begin;

create schema if not exists arcade_private;
revoke all on schema arcade_private from public, anon, authenticated;

create table arcade_private.scores (
  board text not null check (board in ('block-party', 'block-party-bombastic', 'echo-deck', 'maze-dude', 'risky-questions', 'spaghetti-boi')),
  run_id text not null check (length(run_id) between 1 and 128 and run_id not like 'world:%'),
  public_id uuid not null default gen_random_uuid(),
  player_name text not null check (length(trim(player_name)) between 1 and 128),
  score bigint not null check (score between -9007199254740991 and 9007199254740991),
  lines integer,
  achieved_at timestamptz,
  primary key (board, run_id)
);
alter table arcade_private.scores enable row level security;
create index arcade_ranking on arcade_private.scores (board, score desc, achieved_at, public_id);

-- Run IDs also identify checkpoint updates. Only a display ID leaves the database.
create function public.arcade_scores(entries jsonb default '[]') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  result jsonb;
  entry jsonb;
begin
  if jsonb_typeof(entries) is distinct from 'array' or jsonb_array_length(entries) > 64
    or octet_length(entries::text) > 131072 then
    raise exception 'Invalid score batch';
  end if;
  for entry in select value from jsonb_array_elements(entries) loop
    insert into arcade_private.scores as s (board, run_id, player_name, score, lines, achieved_at)
    values (entry->>'board', entry->>'id', entry->>'playerName', (entry->>'score')::bigint,
      (entry->>'lines')::integer, nullif(entry->>'achievedAt', '')::timestamptz)
    on conflict (board, run_id) do update set player_name = excluded.player_name,
      score = excluded.score, lines = excluded.lines, achieved_at = excluded.achieved_at
    where excluded.achieved_at > s.achieved_at or
      (excluded.achieved_at is not distinct from s.achieved_at and excluded.score > s.score);
  end loop;

  select jsonb_object_agg(board, leaders) into result
  from unnest(array['block-party','block-party-bombastic','echo-deck','maze-dude','risky-questions','spaghetti-boi']) boards(board)
  cross join lateral (
    select coalesce(jsonb_agg(jsonb_build_object('id', 'world:' || public_id, 'playerName', player_name,
      'score', score, 'lines', lines, 'achievedAt', coalesce(to_char(achieved_at at time zone 'UTC',
      'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), '')) order by score desc, achieved_at, public_id), '[]') leaders
    from (select * from arcade_private.scores s where s.board = boards.board
      order by score desc, achieved_at, public_id limit 10) top_scores
  ) ranking;
  return result;
end
$$;
revoke all on function public.arcade_scores(jsonb) from public;
grant execute on function public.arcade_scores(jsonb) to anon, authenticated;
commit;
