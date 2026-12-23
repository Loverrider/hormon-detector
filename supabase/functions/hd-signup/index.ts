// Crea un account già confermato.
//
// Perché esiste: l'SMTP predefinito di Supabase invia email solo ai membri del
// team, quindi la conferma via email bloccherebbe ogni nuovo iscritto. Questa
// funzione è raggiungibile solo dal server Next.js, che conosce il segreto di cui
// qui è salvato soltanto l'hash SHA-256.

const SECRET_SHA256 = "__HD_SIGNUP_SECRET_SHA256__";
const MAX_PER_ORA = 5;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/** Chiamata alle API del progetto con la chiave di servizio, che non esce mai da qui. */
function admin(path: string, init: RequestInit = {}) {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  return fetch(Deno.env.get("SUPABASE_URL")! + path, {
    ...init,
    headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
  });
}

async function sha256(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "metodo" }, 405);

  const expected = Deno.env.get("HD_SIGNUP_SECRET_SHA256") ?? SECRET_SHA256;
  if ((await sha256(req.headers.get("x-hd-secret") ?? "")) !== expected) {
    return json({ error: "non_autorizzato" }, 401);
  }

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const ip = typeof body?.ip === "string" ? body.ip : "sconosciuto";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return json({ error: "email" }, 400);
  }
  if (password.length < 8 || password.length > 72) return json({ error: "password" }, 400);

  const ip_hash = await sha256(`${expected}:${ip}`);
  const unOraFa = new Date(Date.now() - 3_600_000).toISOString();
  await admin(`/rest/v1/hd_signup_attempts?created_at=lt.${unOraFa}`, { method: "DELETE" });
  const recenti = await admin(
    `/rest/v1/hd_signup_attempts?select=id&ip_hash=eq.${ip_hash}&limit=${MAX_PER_ORA}`,
  );
  if (!recenti.ok) return json({ error: "server" }, 500);
  if ((await recenti.json()).length >= MAX_PER_ORA) return json({ error: "troppi_tentativi" }, 429);
  const segnato = await admin("/rest/v1/hd_signup_attempts", {
    method: "POST",
    body: JSON.stringify({ ip_hash }),
  });
  if (!segnato.ok) return json({ error: "server" }, 500);

  const creato = await admin("/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      // Dice a hd_delete_account() che questo login appartiene a Hormon Detector.
      app_metadata: { origine: "hormon-detector" },
    }),
  });
  if (creato.ok) return json({ ok: true });
  const errore = await creato.json().catch(() => null);
  if (errore?.error_code === "email_exists") return json({ error: "email_esistente" }, 409);
  if (errore?.error_code === "weak_password") return json({ error: "password_debole" }, 400);
  if (errore?.error_code === "validation_failed") return json({ error: "email" }, 400);
  console.error("admin/users", creato.status, errore?.error_code);
  return json({ error: "server" }, 500);
});
