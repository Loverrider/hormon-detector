-- Hormon Detector su un progetto Supabase tutto suo.
-- Tre tabelle dell'utente (profiles, meals, meal_items), ognuna leggibile e modificabile solo dal
-- suo proprietario, più il contatore delle letture AI, che si tocca solo dalle funzioni in fondo.

-- Profili ---------------------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 40),
  -- { eta, sesso, sensibilita[] }: tutto facoltativo.
  biometric_prefs jsonb not null default '{}'
    check (jsonb_typeof(biometric_prefs) = 'object' and pg_column_size(biometric_prefs) < 2048),
  goals text[] not null default '{}'
    check (cardinality(goals) <= 5 and goals <@ array['pelle', 'viso', 'mascella', 'sguardo', 'capelli']),
  -- { porzioni, preferiti[] }
  app_prefs jsonb not null default '{}'
    check (jsonb_typeof(app_prefs) = 'object' and pg_column_size(app_prefs) < 8192),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Pasti -----------------------------------------------------------------------------------------

create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  logged_date date not null,
  meal_slot text not null check (meal_slot in ('colazione', 'pranzo', 'merenda', 'cena')),
  logged_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  -- Commento e consigli dell'AI, quando ha letto lei il pasto.
  notes jsonb not null default '{}'
    check (jsonb_typeof(notes) = 'object' and pg_column_size(notes) < 8192),
  -- Sale, zuccheri, olio e valori esatti scelti sopra alla stima degli alimenti.
  modifiers_json jsonb not null default '{}'
    check (jsonb_typeof(modifiers_json) = 'object' and pg_column_size(modifiers_json) < 2048),
  nutrients_json jsonb not null
    check (jsonb_typeof(nutrients_json) = 'object' and pg_column_size(nutrients_json) < 4096),
  hormone_snapshot_json jsonb not null
    check (jsonb_typeof(hormone_snapshot_json) = 'array' and pg_column_size(hormone_snapshot_json) < 16384),
  face_snapshot_json jsonb not null
    check (jsonb_typeof(face_snapshot_json) = 'array' and pg_column_size(face_snapshot_json) < 16384),
  total_score smallint not null check (total_score between 0 and 100),
  -- Miniatura compressa. La foto originale non viene mai salvata.
  thumbnail text check (
    char_length(thumbnail) <= 90000 and thumbnail ~ '^data:image/(webp|jpeg);base64,'
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create index meals_user_date_idx on public.meals (user_id, logged_date desc, logged_at desc);

create table public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null,
  user_id uuid not null default auth.uid(),
  position smallint not null default 0 check (position between 0 and 60),
  -- Nome breve del cibo in archivio oppure codice a barre. Vuoto se l'ha riconosciuto l'AI.
  food_id text check (food_id ~ '^[a-z0-9-]{1,80}$'),
  custom_name text check (char_length(custom_name) between 1 and 80),
  quantity_grams numeric(7, 1) not null check (quantity_grams > 0 and quantity_grams <= 3000),
  household_anchor_label text check (char_length(household_anchor_label) <= 60),
  -- { per100 } per gli alimenti che non sono in archivio.
  modifiers_json jsonb not null default '{}'
    check (jsonb_typeof(modifiers_json) = 'object' and pg_column_size(modifiers_json) < 4096),
  check (food_id is not null or custom_name is not null),
  -- Una riga può stare solo in un pasto dello stesso proprietario.
  foreign key (meal_id, user_id) references public.meals (id, user_id) on delete cascade
);

create index meal_items_meal_idx on public.meal_items (meal_id, user_id);
create index meal_items_user_idx on public.meal_items (user_id);

-- Letture AI al giorno. Nessuna regola di accesso: ci scrive solo consume_ai().
create table public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  giorno date not null default current_date,
  conteggio int not null default 0,
  primary key (user_id, giorno)
);

create index ai_usage_giorno_idx on public.ai_usage (giorno);

-- Regole per riga -------------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.meals enable row level security;
alter table public.meal_items enable row level security;
alter table public.ai_usage enable row level security;

create policy "profiles: leggo il mio" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: aggiorno il mio" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "meals: leggo i miei" on public.meals
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "meals: inserisco i miei" on public.meals
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "meals: correggo i miei" on public.meals
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "meals: elimino i miei" on public.meals
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "meal_items: leggo i miei" on public.meal_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "meal_items: inserisco i miei" on public.meal_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "meal_items: correggo i miei" on public.meal_items
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "meal_items: elimino i miei" on public.meal_items
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Trigger ---------------------------------------------------------------------------------------

create function public.segna_modifica()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_modifica before update on public.profiles
  for each row execute function public.segna_modifica();
create trigger meals_modifica before update on public.meals
  for each row execute function public.segna_modifica();

-- Ogni nuovo account ha subito la sua riga in profiles.
create function public.nuovo_utente()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

create trigger nuovo_utente after insert on auth.users
  for each row execute function public.nuovo_utente();

-- Funzioni --------------------------------------------------------------------------------------

-- Pasto e alimenti insieme: o si salva tutto o niente. Valgono le regole per riga di chi chiama.
create function public.save_meal(p_meal jsonb, p_items jsonb, p_id uuid default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 60 then
    raise exception 'alimenti non validi' using errcode = '22023';
  end if;

  if p_id is null then
    insert into public.meals (
      logged_date, meal_slot, logged_at, name, notes, modifiers_json, nutrients_json,
      hormone_snapshot_json, face_snapshot_json, total_score, thumbnail
    ) values (
      (p_meal ->> 'logged_date')::date, p_meal ->> 'meal_slot', (p_meal ->> 'logged_at')::timestamptz,
      p_meal ->> 'name', p_meal -> 'notes', p_meal -> 'modifiers_json', p_meal -> 'nutrients_json',
      p_meal -> 'hormone_snapshot_json', p_meal -> 'face_snapshot_json',
      (p_meal ->> 'total_score')::smallint, p_meal ->> 'thumbnail'
    ) returning id into v_id;
  else
    update public.meals set
      logged_date = (p_meal ->> 'logged_date')::date,
      meal_slot = p_meal ->> 'meal_slot',
      logged_at = (p_meal ->> 'logged_at')::timestamptz,
      name = p_meal ->> 'name',
      notes = p_meal -> 'notes',
      modifiers_json = p_meal -> 'modifiers_json',
      nutrients_json = p_meal -> 'nutrients_json',
      hormone_snapshot_json = p_meal -> 'hormone_snapshot_json',
      face_snapshot_json = p_meal -> 'face_snapshot_json',
      total_score = (p_meal ->> 'total_score')::smallint,
      thumbnail = p_meal ->> 'thumbnail'
    where id = p_id returning id into v_id;
    if v_id is null then
      raise exception 'pasto non trovato' using errcode = 'P0002';
    end if;
    delete from public.meal_items where meal_id = v_id;
  end if;

  insert into public.meal_items (
    meal_id, position, food_id, custom_name, quantity_grams, household_anchor_label, modifiers_json
  )
  select v_id, (n - 1)::smallint, x ->> 'food_id', x ->> 'custom_name', (x ->> 'quantity_grams')::numeric,
    x ->> 'household_anchor_label', coalesce(x -> 'modifiers_json', '{}'::jsonb)
  from jsonb_array_elements(p_items) with ordinality as t (x, n);

  return v_id;
end;
$$;

-- Una lettura AI in meno: 20 al giorno a persona, 300 in tutto.
create function public.consume_ai()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  limite_utente constant int := 20;
  limite_totale constant int := 300;
  uid uuid := auth.uid();
  totale int;
  mio int;
begin
  if uid is null then
    return false;
  end if;

  select coalesce(sum(conteggio), 0) into totale from public.ai_usage where giorno = current_date;
  if totale >= limite_totale then
    return false;
  end if;

  insert into public.ai_usage as u (user_id, giorno, conteggio)
  values (uid, current_date, 1)
  on conflict (user_id, giorno) do update
    set conteggio = u.conteggio + 1
    where u.conteggio < limite_utente
  returning u.conteggio into mio;

  return mio is not null;
end;
$$;

-- Elimina l'account di chi chiama. Profilo, pasti, alimenti e conteggi se ne vanno a cascata.
create function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'non autenticato' using errcode = '42501';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- Permessi --------------------------------------------------------------------------------------

revoke all on public.profiles, public.meals, public.meal_items, public.ai_usage from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, biometric_prefs, goals, app_prefs) on public.profiles to authenticated;
grant select, insert, update, delete on public.meals, public.meal_items to authenticated;

revoke execute on function
  public.segna_modifica(), public.nuovo_utente(), public.consume_ai(), public.delete_account(),
  public.save_meal(jsonb, jsonb, uuid)
  from public, anon, authenticated;
grant execute on function public.consume_ai(), public.delete_account(), public.save_meal(jsonb, jsonb, uuid)
  to authenticated;
