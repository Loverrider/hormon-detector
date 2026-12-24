/** Chi non ha fatto l'accesso non entra da nessuna parte, e chi è entrato vede solo il suo. Prima serve `npm run build`. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { generateKeyPairSync } from "node:crypto";
import { after, before, test } from "node:test";
import { AMBIENTE, avvia, cookie } from "./supabase-finto.mjs";

const PORTA = 3987;
const PORTA_DB = 54331; // non quella di `npm run prova`: possono girare insieme
const BASE = `http://localhost:${PORTA}`;
const PAGINE = ["/cibi", "/cibi/mela", "/cibi/gruppo/voti-bassi", "/pasto", "/diario", "/analisi", "/analisi/insulina", "/profilo", "/profilo/dati"];
let finto;
let sito;
let anna;
let bruno;

const chiedi = (percorso, opzioni = {}) => fetch(BASE + percorso, { redirect: "manual", ...opzioni });
const dentro = (u, opzioni) => ({ cookie: cookie(finto.sessione(u, opzioni)) });
const oggi = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(new Date());
const salva = (headers, corpo) =>
  chiedi("/api/pasti", { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: typeof corpo === "string" ? corpo : JSON.stringify({ slot: "pranzo", giorno: oggi(), ora: "00:05", voci: [{ id: "mela", grammi: 180 }], ...corpo }) });

/** Bloccato: si va al login, si riceve 401, oppure la pagina non esiste. Mai un contenuto. */
async function bloccato(percorso, opzioni) {
  const r = await chiedi(percorso, opzioni);
  if (r.status >= 300 && r.status < 400) {
    const verso = new URL(r.headers.get("location"), BASE);
    if (verso.pathname === "/login") return assert.equal(verso.origin, BASE);
    // Una normalizzazione dell'indirizzo: si segue, e deve finire comunque al login.
    return bloccato(verso.pathname + verso.search, opzioni);
  }
  assert.ok([400, 401, 404, 405].includes(r.status), `${percorso} ha risposto ${r.status}`);
  const testo = await r.text();
  assert.ok(!testo.includes("Cosa hai mangiato") && !testo.includes("Nel tuo piatto"), `${percorso} mostra l'app`);
}

before(async () => {
  finto = await avvia({ porta: PORTA_DB });
  anna = finto.utente;
  bruno = await finto.iscrivi("bruno@example.test", "prova-locale-2");
  sito = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORTA)], {
    env: { ...process.env, ...AMBIENTE, NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${PORTA_DB}`, PORT: String(PORTA) },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await new Promise((ok, no) => {
    sito.stdout.on("data", (x) => String(x).includes("Ready") && ok());
    sito.on("exit", (c) => no(new Error(`next start è uscito con ${c}: hai fatto npm run build?`)));
  });
});
after(() => {
  sito?.kill();
  finto?.server.close();
  finto?.server.closeAllConnections();
});

test("senza accesso si aprono solo login, recupero e privacy", async () => {
  for (const p of ["/login", "/reset-password", "/privacy"]) assert.equal((await chiedi(p)).status, 200, p);
  for (const p of ["/", ...PAGINE, "/diario/0b8f2a5e-1111-4222-8333-444455556666", "/app", "/app/diario", "/ormoni", "/pagina-che-non-esiste", "/login/altro", "/privacy/altro"]) await bloccato(p);
});

test("il login ricorda la pagina chiesta", async () => {
  const r = await chiedi("/diario?giorno=2026-12-24");
  assert.equal(r.status, 303);
  assert.equal(new URL(r.headers.get("location"), BASE).searchParams.get("da"), "/diario?giorno=2026-12-24");
});

test("senza accesso le API rispondono 401", async () => {
  for (const [p, o] of [["/api/cibi?q=nutella"], ["/api/pasti", { method: "POST", body: "{}" }], ["/api/scomponi", { method: "POST", body: new FormData() }], ["/api/esporta"], ["/api/promemoria?pranzo=13:00"], ["/api/altro"]]) {
    const r = await chiedi(p, o);
    assert.equal(r.status, 401, p);
    assert.deepEqual(Object.keys(await r.json()), ["errore"]);
  }
});

test("i trucchi con indirizzi e intestazioni non aprono l'app", async () => {
  for (const p of ["//cibi", "/cibi/", "/CIBI", "/%63ibi", "/diario%2F1", "/login/../cibi", "/login/%2e%2e/cibi", "/cibi.rsc", "/diario?_rsc=1", "/cibi/icon.svg", "/cibi/volto.webp", "/_next/../cibi", "/_next/%2e%2e/cibi", "/en/cibi"]) await bloccato(p);
  for (const headers of [
    { "x-middleware-subrequest": "proxy:proxy:proxy:proxy:proxy" },
    { "x-middleware-subrequest": "middleware:middleware:middleware:middleware:middleware" },
    { "x-middleware-next": "1" },
    { "x-forwarded-host": "localhost", "x-invoke-path": "/login" },
    { RSC: "1" },
    { RSC: "1", "Next-Router-Prefetch": "1" },
    { "x-original-url": "/login", "x-rewrite-url": "/login" },
  ]) {
    await bloccato("/cibi", { headers });
    await bloccato("/profilo", { method: "POST", headers: { ...headers, "Next-Action": "00" }, body: "[]" });
  }
});

test("un cookie falso, scaduto o non firmato non vale", async () => {
  const altra = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey;
  const vera = finto.sessione(anna);
  const cambiata = { ...vera, access_token: vera.access_token.replace(/\.[^.]+\./, (m) => `.${Buffer.from(Buffer.from(m.slice(1, -1), "base64url").toString().replace(anna.id, bruno.id)).toString("base64url")}.`) };
  const scaduta = { ...finto.sessione(anna, { dura: -60 }), refresh_token: "non-esiste" };
  for (const [nome, s] of Object.entries({ "firmata da altri": finto.sessione(anna, { chiave: altra }), "senza firma": finto.sessione(anna, { alg: "none" }), scaduta, "contenuto cambiato": cambiata, vuota: {} })) {
    const headers = { cookie: cookie(s) };
    assert.equal((await chiedi("/cibi", { headers })).status, 303, nome);
    assert.equal((await chiedi("/api/esporta", { headers })).status, 401, nome);
  }
  await bloccato("/cibi", { headers: { cookie: "sb-127-auth-token=non-base64" } });
});

test("con l'accesso si entra, e il login rimanda solo dentro all'app", async () => {
  const headers = dentro(anna);
  for (const p of PAGINE) assert.equal((await chiedi(p, { headers })).status, 200, p);
  for (const [da, verso] of [["/diario", "/diario"], ["//evil.example", "/cibi"], ["https://evil.example", "/cibi"], ["/\\evil.example", "/cibi"], ["/login", "/cibi"]]) {
    const r = await chiedi(`/login?da=${encodeURIComponent(da)}`, { headers });
    assert.ok(r.status >= 300 && r.status < 400, da);
    assert.equal(new URL(r.headers.get("location"), BASE).href, BASE + verso, da);
  }
});

test("un pasto si salva nella sua casella e i conti li fa il server", async () => {
  const headers = dentro(anna);
  const r = await salva(headers, { slot: "merenda", rifinitura: { sale: 1 } });
  assert.equal(r.status, 200);
  const { id } = await r.json();
  const { rows } = await finto.pg.query("select user_id, meal_slot, logged_date::text as giorno, name, nutrients_json, total_score from public.meals where id = $1", [id]);
  assert.equal(rows[0].user_id, anna.id);
  assert.equal(rows[0].meal_slot, "merenda");
  assert.equal(rows[0].giorno, oggi());
  assert.equal(rows[0].name, "Mela");
  assert.equal(rows[0].nutrients_json.salt, 2);
  const diario = await (await chiedi("/diario", { headers })).text();
  assert.ok(diario.includes(`/diario/${id}`));

  const domani = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
  for (const [nome, corpo] of Object.entries({
    "quantità negativa": { voci: [{ id: "mela", grammi: -1 }] },
    "quantità enorme": { voci: [{ id: "mela", grammi: 1e9 }] },
    "valori imposti dal browser": { voci: [{ id: "mela", grammi: 100, per100: { kcal: 0 } }] },
    "voto imposto dal browser": { total_score: 100 },
    "utente imposto dal browser": { user_id: bruno.id },
    "troppe righe": { voci: Array(41).fill({ id: "mela", grammi: 1 }) },
    "codice strano": { voci: [{ id: "../../x", grammi: 10 }] },
    "piatto vuoto": { voci: [] },
    "casella inventata": { slot: "brunch" },
    domani: { giorno: domani },
    "ora sbagliata": { ora: "25:00" },
    "miniatura che è una pagina": { miniatura: "data:text/html;base64,PHNjcmlwdD4=" },
    "non è JSON": "{",
  })) assert.equal((await salva(headers, corpo)).status, 400, nome);
});

test("un utente non legge, non corregge e non esporta i pasti di un altro", async () => {
  const { id } = await (await salva(dentro(anna), { nome: "Segreto di Anna" })).json();
  const altro = dentro(bruno);
  const pagina = await chiedi(`/diario/${id}`, { headers: altro });
  assert.ok(!(await pagina.text()).includes("Segreto di Anna"));
  assert.equal((await salva(altro, { correggi: id, nome: "Rubato" })).status, 404);
  const { rows } = await finto.pg.query("select name from public.meals where id = $1", [id]);
  assert.equal(rows[0].name, "Segreto di Anna");
  const esporta = await (await chiedi("/api/esporta", { headers: altro })).json();
  assert.deepEqual(esporta.pasti, []);
  assert.equal(esporta.email, bruno.email);
  assert.ok((await (await chiedi("/api/esporta", { headers: dentro(anna) })).json()).pasti.some((p) => p.id === id));
});

test("il testo che l'archivio conosce si divide senza chiamare l'AI", async () => {
  const headers = dentro(anna);
  const manda = (campi) => {
    const f = new FormData();
    for (const [k, v] of Object.entries({ slot: "pranzo", ...campi })) f.set(k, v);
    return chiedi("/api/scomponi", { method: "POST", body: f, headers });
  };
  finto.chiamate.length = 0;
  const r = await manda({ testo: "carbonara e una mela" });
  assert.equal(r.status, 200);
  assert.deepEqual((await r.json()).righe.map((x) => x.nome), ["Pasta alla carbonara", "Mela"]);
  assert.ok(!finto.chiamate.some((c) => c.includes("consume_ai")), "non doveva chiedere l'AI");
  assert.equal((await manda({ testo: "" })).status, 400);
  assert.equal((await manda({ testo: "mela", slot: "ieri" })).status, 400);
  assert.equal((await manda({ foto: new Blob(["<svg/>"], { type: "image/svg+xml" }) })).status, 400);
});

test("esportazione e promemoria sono file, privati e leggibili", async () => {
  const headers = dentro(anna);
  const csv = await chiedi("/api/esporta?formato=csv", { headers });
  assert.match(csv.headers.get("content-disposition"), /attachment; filename=".+\.csv"/);
  assert.match(csv.headers.get("cache-control"), /no-store/);
  await salva(headers, { nome: "=1+1" });
  assert.match(await (await chiedi("/api/esporta?formato=csv", { headers })).text(), /;'=1\+1;/);
  const ics = await (await chiedi("/api/promemoria?pranzo=13:00&cena=99:00", { headers })).text();
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 1);
  assert.match(ics, /DTSTART:\d{8}T130000\r\n/);
  assert.equal((await chiedi("/api/promemoria", { headers })).status, 400);
});

test("il link di un'email vale una volta sola e porta solo dentro all'app", async () => {
  const falso = await chiedi("/auth/callback?token_hash=non-esiste&type=email");
  assert.match(falso.headers.get("location"), /\/login\?scaduto=1$/);
  assert.match((await chiedi("/auth/callback?token_hash=non-esiste&type=recovery")).headers.get("location"), /\/reset-password\?scaduto=1$/);
  await fetch(`http://127.0.0.1:${PORTA_DB}/auth/v1/recover`, { method: "POST", body: JSON.stringify({ email: anna.email }) });
  const { search } = new URL(finto.posta.at(-1).link);
  const buono = await chiedi(`/auth/callback${search}&next=https://evil.example`);
  assert.equal(new URL(buono.headers.get("location"), BASE).href, `${BASE}/reset-password`);
  assert.match(buono.headers.get("set-cookie"), /HttpOnly/i);
  assert.match((await chiedi(`/auth/callback${search}`)).headers.get("location"), /\/reset-password\?scaduto=1$/);
});

test("i vecchi indirizzi portano alle sezioni nuove", async () => {
  const headers = dentro(anna);
  for (const [vecchio, nuovo] of [["/app", "/cibi"], ["/app/cibi", "/cibi"], ["/app/diario", "/diario"], ["/app/profilo", "/profilo"], ["/ormoni", "/analisi"]]) {
    const r = await chiedi(vecchio, { headers });
    assert.ok([307, 308].includes(r.status), `${vecchio}: ${r.status}`);
    assert.equal(new URL(r.headers.get("location"), BASE).pathname, nuovo);
  }
});
