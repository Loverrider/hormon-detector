/** Chi non ha fatto l'accesso non entra da nessuna parte. Prima serve `npm run build`. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { generateKeyPairSync } from "node:crypto";
import { after, before, test } from "node:test";
import { AMBIENTE, avvia, cookie, sessione } from "./supabase-finto.mjs";

const PORTA = 3987;
const BASE = `http://localhost:${PORTA}`;
let finto;
let sito;

const chiedi = (percorso, opzioni = {}) => fetch(BASE + percorso, { redirect: "manual", ...opzioni });
const dentro = () => {
  const s = sessione();
  finto.registra(s);
  return { cookie: cookie(s) };
};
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
  assert.ok(!testo.includes("Cosa hai mangiato"), `${percorso} mostra l'app`);
}

before(async () => {
  finto = await avvia();
  sito = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORTA)], { env: { ...process.env, ...AMBIENTE }, stdio: ["ignore", "pipe", "inherit"] });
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

test("senza accesso si aprono solo il login e la privacy", async () => {
  for (const p of ["/login", "/privacy"]) assert.equal((await chiedi(p)).status, 200, p);
  for (const p of ["/", "/app", "/app/diario", "/app/cibi", "/app/profilo", "/app/pasto/0b8f2a5e-1111-4222-8333-444455556666", "/ormoni", "/pagina-che-non-esiste", "/login/altro"]) {
    await bloccato(p);
  }
});

test("il login ricorda la pagina chiesta", async () => {
  const r = await chiedi("/app/diario?pagina=2");
  assert.equal(r.status, 303);
  assert.equal(new URL(r.headers.get("location"), BASE).searchParams.get("da"), "/app/diario?pagina=2");
});

test("senza accesso le API rispondono 401", async () => {
  for (const [p, o] of [["/api/cibi?q=nutella"], ["/api/analizza", { method: "POST", body: new FormData() }], ["/api/analizza"], ["/api/altro"]]) {
    const r = await chiedi(p, o);
    assert.equal(r.status, 401, p);
    assert.deepEqual(Object.keys(await r.json()), ["errore"]);
  }
});

test("i trucchi con indirizzi e intestazioni non aprono l'app", async () => {
  for (const p of ["//app", "/app/", "/APP", "/%61pp", "/app%2Fdiario", "/login/../app", "/login/%2e%2e/app", "/app.rsc", "/app/diario?_rsc=1", "/app/icon.svg", "/app/volto.webp", "/_next/../app", "/_next/%2e%2e/app", "/en/app"]) {
    await bloccato(p);
  }
  for (const headers of [
    { "x-middleware-subrequest": "proxy:proxy:proxy:proxy:proxy" },
    { "x-middleware-subrequest": "middleware:middleware:middleware:middleware:middleware" },
    { "x-middleware-next": "1" },
    { "x-forwarded-host": "localhost", "x-invoke-path": "/login" },
    { RSC: "1" },
    { RSC: "1", "Next-Router-Prefetch": "1" },
    { "x-original-url": "/login", "x-rewrite-url": "/login" },
  ]) {
    await bloccato("/app", { headers });
    await bloccato("/app", { method: "POST", headers: { ...headers, "Next-Action": "00" }, body: "[]" });
  }
});

test("un cookie falso, scaduto o non firmato non vale", async () => {
  const altra = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey;
  const vera = sessione();
  const cambiata = { ...vera, access_token: vera.access_token.replace(/\.[^.]+\./, (m) => `.${Buffer.from(Buffer.from(m.slice(1, -1), "base64url").toString().replace("prova@", "altro@")).toString("base64url")}.`) };
  for (const [nome, s] of Object.entries({
    "firmata da altri": sessione({ chiave: altra }),
    "senza firma": sessione({ alg: "none" }),
    scaduta: sessione({ dura: -60 }),
    "contenuto cambiato": cambiata,
    vuota: {},
  })) {
    const r = await chiedi("/app", { headers: { cookie: cookie(s) } });
    assert.equal(r.status, 303, nome);
    assert.equal((await chiedi("/api/cibi?q=pasta", { headers: { cookie: cookie(s) } })).status, 401, nome);
  }
  await bloccato("/app", { headers: { cookie: "sb-127-auth-token=non-base64" } });
});

test("con l'accesso si entra, e il login rimanda solo dentro all'app", async () => {
  const headers = dentro();
  for (const p of ["/app", "/app/diario", "/app/cibi", "/app/profilo"]) assert.equal((await chiedi(p, { headers })).status, 200, p);
  for (const [da, verso] of [["/app/cibi", "/app/cibi"], ["//evil.example", "/app"], ["https://evil.example", "/app"]]) {
    const r = await chiedi(`/login?da=${encodeURIComponent(da)}`, { headers });
    assert.ok(r.status >= 300 && r.status < 400);
    assert.equal(new URL(r.headers.get("location"), BASE).href, BASE + verso);
  }
});

test("un pasto che l'archivio conosce si salva senza chiamare l'AI", async () => {
  const headers = dentro();
  const manda = (campi) => {
    const f = new FormData();
    for (const [k, v] of Object.entries({ momento: "pranzo", ...campi })) f.set(k, v);
    return chiedi("/api/analizza", { method: "POST", body: f, headers });
  };
  finto.chiamate.length = 0;
  const r = await manda({ testo: "carbonara", voci: JSON.stringify([{ nome: "Pasta alla carbonara", grammi: 200 }]) });
  assert.equal(r.status, 200);
  assert.ok((await r.json()).id);
  assert.ok(!finto.chiamate.some((c) => c.includes("hd_consume_ai")), "non doveva chiedere l'AI");
  const salvato = finto.tabelle.hd_meals.at(-1);
  assert.equal(salvato.fonte, "archivio");
  assert.deepEqual(salvato.alimenti, [{ nome: "Pasta alla carbonara", grammi: 200 }]);

  for (const voci of ['[{"nome":"Mela","grammi":-1}]', '[{"nome":"Mela","grammi":1e9}]', '[{"nome":"Mela","grammi":100,"per100":{"kcal":0}}]', "{", JSON.stringify(Array(41).fill({ nome: "Mela", grammi: 1 })), '[{"codice":"../../x","grammi":10}]']) {
    assert.equal((await manda({ testo: "mela", voci })).status, 400, voci.slice(0, 60));
  }
  assert.equal((await manda({ testo: "", voci: "[]" })).status, 400);
  assert.equal((await manda({ testo: "mela", momento: "ieri" })).status, 400);
});
