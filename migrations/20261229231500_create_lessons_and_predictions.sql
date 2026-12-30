-- Lesson/option allowlist, anonymous prediction votes, and public aggregate counts.
-- Votes hold no personal data: lesson id, option id, a random per-vote nonce and a timestamp.

create table public.lesson_options (
  lesson_id text not null check (lesson_id ~ '^[a-z0-9][a-z0-9-]{1,63}$'),
  option_id text not null check (option_id ~ '^[a-z0-9][a-z0-9-]{0,31}$'),
  primary key (lesson_id, option_id)
);
alter table public.lesson_options enable row level security;
create policy "lesson_options_public_read" on public.lesson_options for select to anon, authenticated using (true);
grant select on public.lesson_options to anon, authenticated;

insert into public.lesson_options (lesson_id, option_id) values
  ('limits-dt', 'vanish'), ('limits-dt', 'tenth'), ('limits-dt', 'same'), ('limits-dt', 'worse'),
  ('projectile-motion', 'thirty'), ('projectile-motion', 'sixty'), ('projectile-motion', 'same'), ('projectile-motion', 'mass'),
  ('derivative-secant', 'vanish'), ('derivative-secant', 'settle'), ('derivative-secant', 'wobble'), ('derivative-secant', 'vertical'),
  ('integration-disks', 'grow'), ('integration-disks', 'settle'), ('integration-disks', 'shrink'),
  ('break-it-sandbox', 'gravity'), ('break-it-sandbox', 'dt'), ('break-it-sandbox', 'damping'), ('break-it-sandbox', 'both');

create table public.prediction_votes (
  id         bigint generated always as identity primary key,
  lesson_id  text not null,
  option_id  text not null,
  nonce      text not null unique check (nonce ~ '^[0-9a-f]{24}$'),
  created_at timestamptz not null default now(),
  foreign key (lesson_id, option_id) references public.lesson_options (lesson_id, option_id)
);
create index prediction_votes_lesson_idx on public.prediction_votes (lesson_id, option_id);

-- RLS on, no policies and no grants: nobody reads or writes rows directly.
alter table public.prediction_votes enable row level security;

-- Counts are public; individual votes are not.
create function public.prediction_counts(p_lesson_id text)
returns table (option_id text, votes integer)
language sql stable security definer set search_path = ''
as $$
  select o.option_id, count(v.id)::integer
  from public.lesson_options o
  left join public.prediction_votes v on v.lesson_id = o.lesson_id and v.option_id = o.option_id
  where o.lesson_id = p_lesson_id
  group by o.option_id
  order by o.option_id
$$;

-- Cast one vote. The nonce makes retries/double-clicks idempotent. A light
-- global brake rejects floods (> 600 votes per lesson per minute).
create function public.cast_prediction(p_lesson_id text, p_option_id text, p_nonce text)
returns table (option_id text, votes integer)
language plpgsql volatile security definer set search_path = ''
as $$
#variable_conflict use_column
begin
  if not exists (select 1 from public.lesson_options o where o.lesson_id = p_lesson_id and o.option_id = p_option_id) then
    raise exception 'unknown lesson or option' using errcode = '22023';
  end if;
  if (select count(*) from public.prediction_votes v
      where v.lesson_id = p_lesson_id and v.created_at > now() - interval '1 minute') > 600 then
    raise exception 'too many votes, try again shortly' using errcode = '54000';
  end if;
  insert into public.prediction_votes (lesson_id, option_id, nonce)
  values (p_lesson_id, p_option_id, p_nonce)
  on conflict (nonce) do nothing;
  return query select * from public.prediction_counts(p_lesson_id);
end
$$;

revoke execute on function public.prediction_counts(text) from public;
revoke execute on function public.cast_prediction(text, text, text) from public;
grant execute on function public.prediction_counts(text) to anon, authenticated;
grant execute on function public.cast_prediction(text, text, text) to anon, authenticated;
