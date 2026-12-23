-- Hormon Detector: profili, pasti e limite di analisi AI.
-- Tutte le tabelle hanno il prefisso hd_ così possono convivere con altre app
-- nello stesso progetto Supabase.

-- Profilo ---------------------------------------------------------------------

create table public.hd_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  sesso text not null default 'n' check (sesso in ('m', 'f', 'n')),
  obiettivi text[] not null default '{}'
    check (
      cardinality(obiettivi) <= 6
      and obiettivi <@ array['viso', 'mascella', 'pelle', 'sguardo', 'capelli', 'muscoli']
    ),
  updated_at timestamptz not null default now()
);

alter table public.hd_profiles enable row level security;

create policy "hd_profiles: leggo il mio" on public.hd_profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "hd_profiles: creo il mio" on public.hd_profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "hd_profiles: aggiorno il mio" on public.hd_profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Pasti -----------------------------------------------------------------------

create table public.hd_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  nome text not null check (char_length(nome) between 1 and 120),
  descrizione text check (char_length(descrizione) <= 1200),
  momento text not null
    check (momento in ('colazione', 'pranzo', 'merenda', 'cena', 'notte')),
  fonte text not null check (fonte in ('ai', 'archivio', 'manuale')),
  nutrienti jsonb not null
    check (jsonb_typeof(nutrienti) = 'object' and pg_column_size(nutrienti) < 4096),
  alimenti jsonb not null default '[]'::jsonb
    check (jsonb_typeof(alimenti) = 'array' and pg_column_size(alimenti) < 16384),
  note jsonb not null default '{}'::jsonb
    check (jsonb_typeof(note) = 'object' and pg_column_size(note) < 16384),
  -- Miniatura compressa (data URL). La foto originale non viene mai salvata.
  miniatura text check (
    char_length(miniatura) <= 90000 and miniatura ~ '^data:image/(webp|jpeg);base64,'
  )
);

create index hd_meals_user_created_idx on public.hd_meals (user_id, created_at desc);

alter table public.hd_meals enable row level security;

create policy "hd_meals: leggo i miei" on public.hd_meals
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "hd_meals: inserisco i miei" on public.hd_meals
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "hd_meals: correggo i miei" on public.hd_meals
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "hd_meals: elimino i miei" on public.hd_meals
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Limite giornaliero di analisi AI ---------------------------------------------
-- Nessuna policy: la tabella si tocca solo tramite le funzioni qui sotto.

create table public.hd_ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  giorno date not null default current_date,
  conteggio int not null default 0,
  primary key (user_id, giorno)
);

create index hd_ai_usage_giorno_idx on public.hd_ai_usage (giorno);

alter table public.hd_ai_usage enable row level security;

create function public.hd_consume_ai()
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

  select coalesce(sum(conteggio), 0) into totale
  from public.hd_ai_usage where giorno = current_date;
  if totale >= limite_totale then
    return false;
  end if;

  insert into public.hd_ai_usage as u (user_id, giorno, conteggio)
  values (uid, current_date, 1)
  on conflict (user_id, giorno) do update
    set conteggio = u.conteggio + 1
    where u.conteggio < limite_utente
  returning u.conteggio into mio;

  return mio is not null;
end;
$$;

-- Cancellazione account -------------------------------------------------------
-- Il progetto Supabase può ospitare altre app con gli stessi account: il login si
-- elimina solo se è nato qui (lo segna hd-signup), altrimenti vanno via solo i dati
-- di Hormon Detector.

create function public.hd_delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'non autenticato';
  end if;

  delete from public.hd_meals where user_id = auth.uid();
  delete from public.hd_profiles where id = auth.uid();
  -- Il conteggio di oggi resta, così cancellare i dati non azzera il limite AI.
  delete from public.hd_ai_usage where user_id = auth.uid() and giorno < current_date;

  delete from auth.users
  where id = auth.uid() and raw_app_meta_data ->> 'origine' = 'hormon-detector';
end;
$$;

-- Limite iscrizioni per IP ----------------------------------------------------
-- Usata solo dalla edge function hd-signup (service role).

create table public.hd_signup_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index hd_signup_attempts_idx on public.hd_signup_attempts (ip_hash, created_at);

alter table public.hd_signup_attempts enable row level security;

-- Permessi --------------------------------------------------------------------

revoke all on public.hd_profiles, public.hd_meals, public.hd_ai_usage, public.hd_signup_attempts
  from anon, authenticated;
grant select, insert, update on public.hd_profiles to authenticated;
grant select, insert, update, delete on public.hd_meals to authenticated;
grant all on public.hd_signup_attempts to service_role;

revoke execute on function public.hd_consume_ai() from public, anon;
revoke execute on function public.hd_delete_account() from public, anon;
grant execute on function public.hd_consume_ai() to authenticated;
grant execute on function public.hd_delete_account() to authenticated;
