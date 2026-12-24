/**
 * Una controfigura di Supabase per provare tutto in locale, senza toccare il database vero.
 * Il database è un Postgres vero in memoria con la migrazione del progetto (postgres.mjs): valgono le stesse
 * regole per riga. Qui si rifanno solo l'API di accesso, con i token firmati come quelli veri (ES256), e
 * la parte dell'API REST che l'app usa. Le email non partono: finiscono in `posta`.
 * Solo per prove: ascolta su 127.0.0.1.
 */
import { createHash, generateKeyPairSync, randomUUID, sign, verify } from "node:crypto";
import { createServer } from "node:http";
import { apri, come } from "./postgres.mjs";

export const ACCOUNT = { email: "prova@example.test", password: "prova-locale-1" };

const b64 = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const KID = randomUUID();

export function firma(claims, { chiave = privateKey, alg = "ES256" } = {}) {
  const testa = `${b64({ alg, typ: "JWT", kid: KID })}.${b64(claims)}`;
  return `${testa}.${alg === "none" ? "" : sign("sha256", Buffer.from(testa), { key: chiave, dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
}

/** Il cookie di sessione come lo scrive @supabase/ssr. */
export const cookie = (sessione) => `sb-127-auth-token=base64-${b64(sessione)}`;

const persona = (u) => ({
  id: u.id, aud: "authenticated", role: "authenticated", email: u.email, email_confirmed_at: u.confermato ? u.creato : undefined,
  app_metadata: { provider: "email" }, user_metadata: u.dati ?? {}, identities: [{ provider: "email" }], created_at: u.creato,
});

const NOMI = /^[a-z_]+$/;
/** Divide "a, b, c(d, e)" alle virgole fuori dalle parentesi. */
const dividi = (s) => s.replace(/\s+/g, "").split(/,(?![^(]*\))/);

export async function avvia({ porta = 54321, conferma = true, pg } = {}) {
  pg ??= await apri();
  const utenti = new Map(); // email → utente
  const sessioni = new Map(); // refresh token → { utente, id, amr }
  const codici = new Map(); // link delle email e codici PKCE → { utente, tipo, sfida }
  const posta = [];
  const chiamate = [];

  async function iscrivi(email, password, dati = {}, confermato = true) {
    const { rows } = await pg.query("insert into auth.users (email) values ($1) returning id", [email]);
    const u = { id: rows[0].id, email, password, dati, confermato, creato: new Date().toISOString() };
    utenti.set(email, u);
    return u;
  }

  function sessione(u, { dura = 3600, metodo = "password", id = randomUUID(), amr, ...firmaCon } = {}) {
    const ora = Math.floor(Date.now() / 1000);
    amr ??= [{ method: metodo, timestamp: ora }];
    const claims = { iss: "http://127.0.0.1/auth/v1", sub: u.id, aud: "authenticated", role: "authenticated", email: u.email, app_metadata: { provider: "email" }, session_id: id, aal: "aal1", amr, iat: ora, exp: ora + dura };
    const refresh = randomUUID().slice(0, 12);
    sessioni.set(refresh, { utente: u, id, amr });
    return { access_token: firma(claims, firmaCon), token_type: "bearer", expires_in: dura, expires_at: ora + dura, refresh_token: refresh, user: persona(u) };
  }

  function scrivi(u, tipo, corpo, torna) {
    const token = createHash("sha256").update(randomUUID()).digest("hex");
    codici.set(token, { utente: u, tipo, sfida: corpo.code_challenge });
    const sito = new URL(torna || "http://localhost:3000").origin;
    // Lo stesso link dei modelli in supabase/templates.
    posta.push({ a: u.email, tipo, link: `${sito}/auth/callback?token_hash=${token}&type=${tipo}` });
    if (process.env.MOSTRA_POSTA) console.log(`\nEmail per ${u.email} (${tipo}): ${posta.at(-1).link}\n`);
  }

  const chi = (req) => {
    const t = (req.headers.authorization ?? "").replace(/^Bearer /, "").split(".");
    if (t.length !== 3 || !verify("sha256", Buffer.from(`${t[0]}.${t[1]}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(t[2], "base64url"))) return null;
    const c = JSON.parse(Buffer.from(t[1], "base64url").toString());
    return c.exp > Date.now() / 1000 ? c : null;
  };

  async function accesso(via, p, corpo, req, dai) {
    const no = (stato, codice) => dai(stato, { code: stato, error_code: codice, msg: codice });
    switch (via) {
      case ".well-known/jwks.json":
        return dai(200, { keys: [{ ...publicKey.export({ format: "jwk" }), kid: KID, alg: "ES256", use: "sig", key_ops: ["verify"] }] });
      case "signup": {
        const gia = utenti.get(corpo.email);
        if (corpo.password.length < 8) return no(422, "weak_password");
        // Come Supabase con la conferma accesa: se l'account c'è già, la risposta non lo dice.
        if (gia) return conferma ? dai(200, { ...persona({ ...gia, id: randomUUID(), dati: {}, confermato: false }), identities: [] }) : no(422, "user_already_exists");
        const u = await iscrivi(corpo.email, corpo.password, corpo.data, !conferma);
        if (!conferma) return dai(200, sessione(u));
        scrivi(u, "email", corpo, p.get("redirect_to"));
        return dai(200, persona(u));
      }
      case "token": {
        const tipo = p.get("grant_type");
        if (tipo === "password") {
          const u = utenti.get(corpo.email);
          if (!u || u.password !== corpo.password) return no(400, "invalid_credentials");
          return u.confermato ? dai(200, sessione(u)) : no(400, "email_not_confirmed");
        }
        if (tipo === "refresh_token") {
          const s = sessioni.get(corpo.refresh_token);
          if (!s) return no(400, "refresh_token_not_found");
          sessioni.delete(corpo.refresh_token);
          return dai(200, sessione(s.utente, s));
        }
        return no(400, "validation_failed");
      }
      case "resend": {
        const u = utenti.get(corpo.email);
        if (u && !u.confermato) scrivi(u, "email", corpo, p.get("redirect_to"));
        return dai(200, {});
      }
      case "recover": {
        const u = utenti.get(corpo.email);
        if (u) scrivi(u, "recovery", corpo, p.get("redirect_to"));
        return dai(200, {});
      }
      case "verify": {
        const c = codici.get(corpo.token_hash);
        if (!c || c.tipo !== corpo.type) return no(403, "otp_expired");
        codici.delete(corpo.token_hash);
        c.utente.confermato = true;
        return dai(200, sessione(c.utente, { metodo: c.tipo === "recovery" ? "recovery" : "otp" }));
      }
    }
    const io = chi(req);
    if (!io) return no(401, "bad_jwt");
    const u = [...utenti.values()].find((x) => x.id === io.sub);
    if (via === "logout") {
      const quali = { local: (s) => s.id === io.session_id, others: (s) => s.id !== io.session_id, global: () => true }[p.get("scope") ?? "global"];
      for (const [k, s] of sessioni) if (s.utente.id === io.sub && quali(s)) sessioni.delete(k);
      return dai(204);
    }
    if (via === "user" && u) {
      if (req.method === "PUT") {
        if (corpo.password === u.password) return no(422, "same_password");
        if (corpo.password) u.password = corpo.password;
      }
      return dai(200, persona(u));
    }
    return no(404, "user_not_found");
  }

  /** Il pezzo di PostgREST che serve: ogni richiesta gira con il ruolo e le regole di chi chiama. */
  async function dati(via, p, corpo, req, dai, res) {
    const io = chi(req);
    if (!io) return dai(401, { code: "PGRST301", message: "JWT" });
    try {
      if (via.startsWith("rpc/")) {
        const nome = via.slice(4);
        if (!NOMI.test(nome)) return dai(404, {});
        const voci = Object.entries(corpo ?? {});
        const x = await come(pg, io.sub, async (tx) => {
          const r = await tx.query(
            `select public.${nome}(${voci.map(([k], i) => `${k} => $${i + 1}`).join(", ")}) as x`,
            voci.map(([, v]) => (v && typeof v === "object" ? JSON.stringify(v) : v)),
          );
          return r.rows[0].x;
        });
        // Nel database vero la riga di auth.users e le sessioni spariscono insieme.
        if (nome === "delete_account") {
          for (const [k, u] of utenti) if (u.id === io.sub) utenti.delete(k);
          for (const [k, s] of sessioni) if (s.utente.id === io.sub) sessioni.delete(k);
        }
        return x === null || x === "" ? dai(204) : dai(200, x);
      }
      if (!NOMI.test(via)) return dai(404, {});
      const valori = [];
      const dove = [...p].flatMap(([k, v]) => {
        if (["select", "order", "limit", "offset", "columns"].includes(k)) return [];
        const m = /^(eq|gte|lte)\.(.*)$/s.exec(v);
        if (!NOMI.test(k) || !m) throw Object.assign(new Error(`filtro ${k}=${v}`), { code: "PGRST100" });
        valori.push(m[2]);
        return [`t.${k} ${{ eq: "=", gte: ">=", lte: "<=" }[m[1]]} $${valori.length}`];
      });
      const filtro = dove.length ? `where ${dove.join(" and ")}` : "";
      const righe = await come(pg, io.sub, async (tx) => {
        if (req.method === "PATCH") {
          const voci = Object.entries(corpo);
          if (!voci.every(([k]) => NOMI.test(k))) throw new Error("colonna");
          const inizio = valori.length;
          return (await tx.query(
            `update public.${via} t set ${voci.map(([k], i) => `${k} = $${inizio + i + 1}`).join(", ")} ${filtro}`,
            [...valori, ...voci.map(([, v]) => (v && typeof v === "object" && !Array.isArray(v) ? JSON.stringify(v) : v))],
          )).rows;
        }
        if (req.method === "DELETE") return (await tx.query(`delete from public.${via} t ${filtro}`, valori)).rows;
        const colonne = dividi(p.get("select") ?? "*").map((c) => {
          const figlia = /^([a-z_]+)\(([a-z_,]+)\)$/.exec(c);
          if (figlia) return `(select coalesce(json_agg(f), '[]') from (select ${figlia[2]} from public.${figlia[1]} c where c.meal_id = t.id) f) as ${figlia[1]}`;
          if (c !== "*" && !NOMI.test(c)) throw new Error(`colonna ${c}`);
          return `t.${c}`;
        });
        const ordine = p.get("order")?.split(",").map((o) => {
          const [c, verso] = o.split(".");
          if (!NOMI.test(c)) throw new Error("ordine");
          return `t.${c} ${verso === "desc" ? "desc" : "asc"}`;
        });
        const da = Number(p.get("offset") ?? 0);
        const { rows } = await tx.query(
          `select coalesce(json_agg(r), '[]') as r, (select count(*)::int from public.${via} t ${filtro}) as n
           from (select ${colonne.join(", ")} from public.${via} t ${filtro} ${ordine ? `order by ${ordine.join(", ")}` : ""} limit ${Number(p.get("limit") ?? 1000)} offset ${da}) r`,
          valori,
        );
        res.setHeader("Content-Range", `${rows[0].r.length ? `${da}-${da + rows[0].r.length - 1}` : "*"}/${rows[0].n}`);
        return rows[0].r;
      });
      return dai(200, righe);
    } catch (e) {
      return dai(e.code === "42501" ? 403 : 400, { code: e.code, message: e.message });
    }
  }

  const rispondi = async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let corpo = "";
    for await (const x of req) corpo += x;
    corpo = corpo ? JSON.parse(corpo) : null;
    chiamate.push(`${req.method} ${url.pathname}`);
    const dai = (stato, x) => {
      res.writeHead(stato, { "Content-Type": "application/json" });
      res.end(x === undefined ? "" : JSON.stringify(x));
    };
    if (url.pathname.startsWith("/auth/v1/")) return accesso(url.pathname.slice(9), url.searchParams, corpo, req, dai);
    if (url.pathname.startsWith("/rest/v1/")) return dati(url.pathname.slice(9), url.searchParams, corpo, req, dai, res);
    return dai(404, {});
  };
  // Un errore qui deve farsi vedere, non lasciare il sito in attesa.
  const server = createServer((req, res) => rispondi(req, res).catch((e) => {
    console.error("Supabase finto:", e);
    res.writeHead(500).end();
  }));
  const utente = await iscrivi(ACCOUNT.email, ACCOUNT.password);
  await new Promise((ok) => server.listen(porta, "127.0.0.1", ok));
  return { server, pg, posta, chiamate, utenti, utente, iscrivi, sessione };
}

export const AMBIENTE = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "chiave-finta",
  NEXT_PUBLIC_SITE_URL: "",
  AI_GATEWAY_API_KEY: "",
  ANTHROPIC_API_KEY: "",
  VERCEL_OIDC_TOKEN: "",
};
