/**
 * Un Postgres vero, in memoria, con la migrazione vera di supabase/migrations.
 * Di Supabase si rifà solo il contorno: i ruoli, auth.users e auth.uid().
 */
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const CARTELLA = new URL("../supabase/migrations/", import.meta.url);

export async function apri() {
  const pg = new PGlite();
  await pg.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text unique, created_at timestamptz not null default now());
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    grant execute on function auth.uid() to anon, authenticated, service_role;
    -- Come nei progetti Supabase: le tabelle nuove nascono aperte ai ruoli dell'API, le chiude la migrazione.
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  `);
  for (const f of readdirSync(CARTELLA).sort()) await pg.exec(readFileSync(new URL(f, CARTELLA), "utf8"));
  return pg;
}

/** Esegue come farebbe l'API di Supabase: con il ruolo e l'identità di chi chiama. */
export const come = (pg, uid, fai) =>
  pg.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [uid ?? ""]);
    await tx.exec(`set local role ${uid ? "authenticated" : "anon"}`);
    return fai(tx);
  });
