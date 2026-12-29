-- Shareable challenge presets behind /c/<code>. Public by design: they hold
-- only slider values and an optional short note, never who created them.

create table public.shared_challenges (
  code       text primary key check (code ~ '^[a-z2-9]{6}$'),
  lesson_id  text not null check (lesson_id ~ '^[a-z0-9][a-z0-9-]{1,63}$'),
  params     jsonb not null check (jsonb_typeof(params) = 'object' and pg_column_size(params) <= 512),
  note       text check (note is null or (char_length(note) <= 140 and note !~ '[<>]')),
  created_at timestamptz not null default now()
);
create index shared_challenges_created_idx on public.shared_challenges (created_at);

alter table public.shared_challenges enable row level security;
create policy "shared_challenges_public_read" on public.shared_challenges for select to anon, authenticated using (true);
grant select on public.shared_challenges to anon, authenticated;
-- No insert/update/delete grants: rows are created only through the function below.

create function public.create_shared_challenge(p_lesson_id text, p_params jsonb, p_note text default null)
returns text
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_code text;
  v_key text;
  v_alphabet constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  i int;
begin
  if not exists (select 1 from public.lesson_options o where o.lesson_id = p_lesson_id) then
    raise exception 'unknown lesson' using errcode = '22023';
  end if;
  if jsonb_typeof(p_params) <> 'object' or (select count(*) from jsonb_object_keys(p_params)) > 3 then
    raise exception 'params must be an object with at most 3 keys' using errcode = '22023';
  end if;
  for v_key in select jsonb_object_keys(p_params) loop
    if v_key !~ '^[a-z][a-z0-9-]{0,23}$' or jsonb_typeof(p_params -> v_key) <> 'number' then
      raise exception 'invalid param %', v_key using errcode = '22023';
    end if;
  end loop;
  if (select count(*) from public.shared_challenges s where s.created_at > now() - interval '1 minute') > 300 then
    raise exception 'too many links, try again shortly' using errcode = '54000';
  end if;
  loop
    v_code := '';
    for i in 1..6 loop
      v_code := v_code || substr(v_alphabet, 1 + floor(random() * length(v_alphabet))::int, 1);
    end loop;
    begin
      insert into public.shared_challenges (code, lesson_id, params, note)
      values (v_code, p_lesson_id, p_params, nullif(btrim(p_note), ''));
      return v_code;
    exception when unique_violation then
      -- Collision: try another code.
    end;
  end loop;
end
$$;

revoke execute on function public.create_shared_challenge(text, jsonb, text) from public;
grant execute on function public.create_shared_challenge(text, jsonb, text) to anon, authenticated;
