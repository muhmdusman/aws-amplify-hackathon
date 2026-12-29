-- Optional signed-in features: cross-device progress and teacher challenge packs.
-- Owner-only RLS on both tables. Every UPDATE policy has a matching SELECT
-- policy (otherwise PostgREST updates silently touch 0 rows) and WITH CHECK.

create table public.user_progress (
  id         bigint generated always as identity primary key,
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  lesson_id  text not null check (lesson_id ~ '^[a-z0-9][a-z0-9-]{1,63}$'),
  data       jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 1024),
  updated_at timestamptz not null default now(),
  unique (owner_id, lesson_id)
);
create index user_progress_owner_idx on public.user_progress (owner_id);

alter table public.user_progress enable row level security;
create policy "progress_select_own" on public.user_progress for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "progress_insert_own" on public.user_progress for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "progress_update_own" on public.user_progress for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "progress_delete_own" on public.user_progress for delete to authenticated
  using ((select auth.uid()) = owner_id);
-- Key column is generated always; owners may write lesson_id, data, updated_at.
grant select, delete on public.user_progress to authenticated;
grant insert (lesson_id, data, updated_at), update (data, updated_at) on public.user_progress to authenticated;

create table public.challenge_packs (
  id              bigint generated always as identity primary key,
  owner_id        text not null default auth.uid() references auth."user"(id) on delete cascade,
  class_code      text not null unique check (class_code ~ '^[a-z2-9]{6}$'),
  title           text not null check (char_length(title) between 3 and 80 and title !~ '[<>]'),
  challenge_codes text[] not null check (cardinality(challenge_codes) between 2 and 5),
  created_at      timestamptz not null default now()
);
create index challenge_packs_owner_idx on public.challenge_packs (owner_id);

alter table public.challenge_packs enable row level security;
create policy "packs_select_own" on public.challenge_packs for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "packs_insert_own" on public.challenge_packs for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "packs_update_own" on public.challenge_packs for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "packs_delete_own" on public.challenge_packs for delete to authenticated
  using ((select auth.uid()) = owner_id);
grant select, delete on public.challenge_packs to authenticated;
grant insert (class_code, title, challenge_codes), update (title, challenge_codes) on public.challenge_packs to authenticated;

-- Students open a pack by class code without signing in. Returns only the
-- title and challenge codes, never the owner.
create function public.get_challenge_pack(p_class_code text)
returns table (title text, challenge_codes text[])
language sql stable security definer set search_path = ''
as $$
  select p.title, p.challenge_codes from public.challenge_packs p where p.class_code = p_class_code
$$;
revoke execute on function public.get_challenge_pack(text) from public;
grant execute on function public.get_challenge_pack(text) to anon, authenticated;
