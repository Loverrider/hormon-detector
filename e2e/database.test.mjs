/** La migrazione su un Postgres vero: profilo automatico, dati separati fra utenti, limiti, cancellazione. */
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { apri, come } from "./postgres.mjs";

let pg;
let anna;
let bruno;
const iscrivi = async (email) => (await pg.query("insert into auth.users (email) values ($1) returning id", [email])).rows[0].id;
const pasto = (cambi = {}) => ({
  logged_date: "2026-12-24", meal_slot: "pranzo", logged_at: "2026-12-24T12:00:00Z", name: "Carbonara", notes: {}, modifiers_json: {},
  nutrients_json: { kcal: 600 }, hormone_snapshot_json: [], face_snapshot_json: [], total_score: 58, thumbnail: null, ...cambi,
});
const alimento = (cambi = {}) => ({ food_id: "pasta-alla-carbonara", custom_name: null, quantity_grams: 200, household_anchor_label: "1 piatto", modifiers_json: {}, ...cambi });
const salva = (uid, m = pasto(), righe = [alimento()], id = null) =>
  come(pg, uid, async (tx) => (await tx.query("select public.save_meal($1::jsonb, $2::jsonb, $3) as id", [JSON.stringify(m), JSON.stringify(righe), id])).rows[0].id);
const conta = (uid, tabella) => come(pg, uid, async (tx) => (await tx.query(`select count(*)::int as n from public.${tabella}`)).rows[0].n);
const fallisce = (promessa, codice) => assert.rejects(promessa, (e) => e.code === codice || assert.fail(`${e.code} ${e.message}`));

before(async () => {
  pg = await apri();
  [anna, bruno] = [await iscrivi("anna@example.test"), await iscrivi("bruno@example.test")];
});

test("ogni tabella pubblica ha la protezione per riga", async () => {
  const { rows } = await pg.query("select relname, relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace where nspname = 'public' and relkind = 'r' order by 1");
  assert.deepEqual(rows.map((r) => r.relname), ["ai_usage", "meal_items", "meals", "profiles"]);
  assert.ok(rows.every((r) => r.relrowsecurity));
});

test("un account nuovo ha subito il suo profilo", async () => {
  for (const u of [anna, bruno]) assert.equal(await conta(u, "profiles"), 1);
});

test("un pasto si salva con gli alimenti in ordine, e si corregge", async () => {
  const id = await salva(anna, pasto(), [alimento(), alimento({ food_id: null, custom_name: "Salsa della nonna", quantity_grams: 15.5, modifiers_json: { per100: { kcal: 80 } } })]);
  const leggi = () => come(pg, anna, async (tx) => (await tx.query("select food_id, custom_name, quantity_grams::float as g, position from public.meal_items where meal_id = $1 order by position", [id])).rows);
  assert.deepEqual(await leggi(), [
    { food_id: "pasta-alla-carbonara", custom_name: null, g: 200, position: 0 },
    { food_id: null, custom_name: "Salsa della nonna", g: 15.5, position: 1 },
  ]);
  assert.equal(await salva(anna, pasto({ meal_slot: "cena", total_score: 61 }), [alimento({ food_id: "mela", quantity_grams: 180 })], id), id);
  assert.equal((await leggi()).length, 1);
  assert.equal(await conta(anna, "meals"), 1);
});

test("se una riga non è valida non resta niente a metà", async () => {
  const prima = [await conta(anna, "meals"), await conta(anna, "meal_items")];
  await fallisce(salva(anna, pasto(), [alimento(), alimento({ quantity_grams: -5 })]), "23514");
  await fallisce(salva(anna, pasto({ meal_slot: "notte" })), "23514");
  await fallisce(salva(anna, pasto({ total_score: 140 })), "23514");
  await fallisce(salva(anna, pasto({ thumbnail: "https://example.test/x.jpg" })), "23514");
  await fallisce(salva(anna, pasto(), Array(61).fill(alimento())), "22023");
  assert.deepEqual([await conta(anna, "meals"), await conta(anna, "meal_items")], prima);
});

test("un utente non vede, non cambia e non cancella i dati di un altro", async () => {
  const id = await salva(anna);
  assert.equal(await conta(bruno, "meals"), 0);
  assert.equal(await conta(bruno, "meal_items"), 0);
  await fallisce(salva(bruno, pasto(), [alimento()], id), "P0002");
  await come(pg, bruno, async (tx) => {
    assert.equal((await tx.query("delete from public.meals where id = $1", [id])).affectedRows, 0);
    assert.equal((await tx.query("update public.meals set name = 'x' where id = $1", [id])).affectedRows, 0);
    assert.equal((await tx.query("update public.profiles set display_name = 'x' where id = $1", [anna])).affectedRows, 0);
  });
  // Nemmeno scrivendo il nome dell'altro, o attaccando una riga al suo pasto.
  await fallisce(come(pg, bruno, (tx) => tx.query("insert into public.meals (user_id, logged_date, meal_slot, name, nutrients_json, hormone_snapshot_json, face_snapshot_json, total_score) values ($1, '2026-12-24', 'cena', 'x', '{}', '[]', '[]', 5)", [anna])), "42501");
  await fallisce(come(pg, bruno, (tx) => tx.query("insert into public.meal_items (meal_id, food_id, quantity_grams) values ($1, 'mela', 10)", [id])), "23503");
  assert.equal(await conta(anna, "meals"), 2);
});

test("chi non ha fatto l'accesso non legge niente e non chiama funzioni", async () => {
  for (const t of ["profiles", "meals", "meal_items", "ai_usage"]) await fallisce(conta(null, t), "42501");
  for (const f of ["consume_ai()", "delete_account()", "save_meal('{}', '[]')"]) await fallisce(come(pg, null, (tx) => tx.query(`select public.${f}`)), "42501");
});

test("il proprio profilo si cambia solo nelle colonne previste", async () => {
  await come(pg, anna, (tx) => tx.query("update public.profiles set display_name = 'Anna', goals = '{pelle,capelli}'"));
  await fallisce(come(pg, anna, (tx) => tx.query("update public.profiles set goals = '{ali}'")), "23514");
  await fallisce(come(pg, anna, (tx) => tx.query("update public.profiles set id = gen_random_uuid()")), "42501");
  await fallisce(come(pg, anna, (tx) => tx.query("update public.profiles set created_at = now()")), "42501");
  await fallisce(come(pg, anna, (tx) => tx.query("insert into public.profiles (id) values (gen_random_uuid())")), "42501");
  await fallisce(come(pg, anna, (tx) => tx.query("delete from public.profiles")), "42501");
});

test("venti letture AI al giorno, e il contatore non si tocca a mano", async () => {
  const chiedi = () => come(pg, bruno, async (tx) => (await tx.query("select public.consume_ai() as ok")).rows[0].ok);
  for (let i = 0; i < 20; i++) assert.equal(await chiedi(), true, `lettura ${i + 1}`);
  assert.equal(await chiedi(), false);
  await fallisce(come(pg, bruno, (tx) => tx.query("update public.ai_usage set conteggio = 0")), "42501");
});

test("eliminare l'account porta via tutto, e solo il proprio", async () => {
  await salva(bruno);
  await come(pg, bruno, (tx) => tx.query("select public.delete_account()"));
  for (const [t, col] of [["profiles", "id"], ["meals", "user_id"], ["meal_items", "user_id"], ["ai_usage", "user_id"]]) {
    assert.equal((await pg.query(`select count(*)::int as n from public.${t} where ${col} = $1`, [bruno])).rows[0].n, 0, t);
  }
  assert.equal((await pg.query("select count(*)::int as n from auth.users")).rows[0].n, 1);
  assert.equal(await conta(anna, "meals"), 2);
});
