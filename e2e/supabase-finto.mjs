/**
 * Una controfigura di Supabase per provare l'accesso in locale, senza toccare il database vero.
 * Firma i token come quello vero (ES256, chiave pubblica su /jwks.json) e tiene i dati in memoria.
 * Solo per prove: ascolta su 127.0.0.1 e l'unico account è quello qui sotto.
 */
import { generateKeyPairSync, randomUUID, sign, verify } from "node:crypto";
import { createServer } from "node:http";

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

const utente = { id: randomUUID(), aud: "authenticated", role: "authenticated", email: ACCOUNT.email, app_metadata: { provider: "email", origine: "hormon-detector" }, user_metadata: {}, created_at: new Date().toISOString() };

export function sessione({ dura = 3600, ...firmaCon } = {}) {
  const ora = Math.floor(Date.now() / 1000);
  const claims = { iss: "http://127.0.0.1/auth/v1", sub: utente.id, aud: "authenticated", role: "authenticated", email: utente.email, app_metadata: utente.app_metadata, session_id: randomUUID(), aal: "aal1", iat: ora, exp: ora + dura };
  return { access_token: firma(claims, firmaCon), token_type: "bearer", expires_in: dura, expires_at: ora + dura, refresh_token: randomUUID().slice(0, 12), user: utente };
}

export function avvia(porta = 54321) {
  const tabelle = { hd_meals: [], hd_profiles: [] };
  const chiamate = [];
  const validi = new Set();

  const chi = (req) => {
    const t = (req.headers.authorization ?? "").replace(/^Bearer /, "").split(".");
    if (t.length !== 3 || !verify("sha256", Buffer.from(`${t[0]}.${t[1]}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(t[2], "base64url"))) return null;
    const c = JSON.parse(Buffer.from(t[1], "base64url").toString());
    return c.exp > Date.now() / 1000 ? c.sub : null;
  };

  const rispondi = async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    const p = url.searchParams;
    let corpo = "";
    for await (const x of req) corpo += x;
    corpo = corpo ? JSON.parse(corpo) : null;
    chiamate.push(`${req.method} ${url.pathname}`);
    const dai = (stato, x, testate = {}) => {
      res.writeHead(stato, { "Content-Type": "application/json", ...testate });
      res.end(x === undefined ? "" : JSON.stringify(x));
    };

    if (url.pathname === "/auth/v1/.well-known/jwks.json") {
      return dai(200, { keys: [{ ...publicKey.export({ format: "jwk" }), kid: KID, alg: "ES256", use: "sig", key_ops: ["verify"] }] });
    }
    if (url.pathname === "/auth/v1/token") {
      const giusto = p.get("grant_type") === "password" ? corpo.email === ACCOUNT.email && corpo.password === ACCOUNT.password : validi.delete(corpo.refresh_token);
      if (!giusto) return dai(400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
      const s = sessione();
      validi.add(s.refresh_token);
      return dai(200, s);
    }
    const io = chi(req);
    if (!io) return dai(401, { code: 401, error_code: "bad_jwt", msg: "invalid JWT" });
    if (url.pathname === "/auth/v1/logout") return dai(204);
    if (url.pathname === "/auth/v1/user") return dai(200, utente);
    if (url.pathname === "/rest/v1/rpc/hd_consume_ai") return dai(200, false);
    if (url.pathname === "/rest/v1/rpc/hd_delete_account") {
      for (const t of Object.values(tabelle)) t.length = 0;
      return dai(204);
    }

    const nome = url.pathname.replace("/rest/v1/", "");
    const t = tabelle[nome];
    if (!t) return dai(404, { message: "tabella sconosciuta" });
    const padrone = nome === "hd_meals" ? "user_id" : "id";
    const giusta = (r) => r[padrone] === io && [...p].every(([k, v]) => {
      if (["select", "order", "limit", "offset", "columns", "on_conflict"].includes(k)) return true;
      const [op, ...resto] = v.split(".");
      const x = resto.join(".");
      return op === "eq" ? String(r[k]) === x : op === "gte" ? r[k] >= x : false;
    });
    let righe;
    if (req.method === "GET" || req.method === "HEAD") {
      righe = t.filter(giusta).sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));
      const tutte = righe.length;
      const da = Number(p.get("offset") ?? 0);
      righe = righe.slice(da, da + Number(p.get("limit") ?? 1000));
      res.setHeader("Content-Range", `${righe.length ? `${da}-${da + righe.length - 1}` : "*"}/${tutte}`);
    } else if (req.method === "POST") {
      righe = [corpo].flat().map((x) => ({ ...(nome === "hd_meals" ? { id: randomUUID(), created_at: new Date().toISOString() } : {}), ...x, [padrone]: io }));
      for (const r of righe) {
        const i = t.findIndex((y) => y.id === r.id);
        if (i >= 0) t[i] = { ...t[i], ...r };
        else t.push(r);
      }
    } else if (req.method === "PATCH") {
      righe = t.filter(giusta);
      for (const r of righe) Object.assign(r, corpo);
    } else {
      righe = t.filter(giusta);
      for (const r of righe) t.splice(t.indexOf(r), 1);
    }
    if (req.headers.accept?.includes("vnd.pgrst.object")) {
      return righe.length === 1 ? dai(200, righe[0]) : dai(406, { code: "PGRST116", message: "righe: " + righe.length });
    }
    return dai(req.method === "POST" ? 201 : 200, righe);
  };
  // Un errore qui deve farsi vedere, non lasciare il sito in attesa.
  const server = createServer((req, res) => rispondi(req, res).catch((e) => {
    console.error("Supabase finto:", e);
    res.writeHead(500).end();
  }));
  return new Promise((ok) => server.listen(porta, "127.0.0.1", () => ok({ server, tabelle, chiamate, utente, registra: (s) => validi.add(s.refresh_token) })));
}

export const AMBIENTE = {
  SUPABASE_URL: "http://127.0.0.1:54321",
  SUPABASE_PUBLISHABLE_KEY: "chiave-finta",
  AI_GATEWAY_API_KEY: "",
  ANTHROPIC_API_KEY: "",
  VERCEL_OIDC_TOKEN: "",
};

// Da solo: `node e2e/supabase-finto.mjs`, per usare il sito in locale con l'account di prova.
if (process.argv[1]?.endsWith("supabase-finto.mjs")) {
  await avvia();
  console.log(`Supabase finto su ${AMBIENTE.SUPABASE_URL}. Accedi con l'account scritto in e2e/supabase-finto.mjs.`);
}
