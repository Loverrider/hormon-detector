"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sito } from "@/lib/ambiente";
import { FASCE } from "@/lib/engine";
import { CASA, dopoAccesso } from "@/lib/percorsi";
import { SENSIBILITA, type Sensibilita } from "@/lib/sensibilita";
import { configurato, db, profilo, type Profilo, richiediUtente } from "@/lib/supabase";
import { ZONE_VISO } from "@/lib/zone";

export type Campo = "email" | "password" | "attuale" | "consenso" | "nome";
export type Stato = {
  /** Errori accanto al campo che li ha causati. */
  errori?: Partial<Record<Campo, string>>;
  /** Errore che non dipende da un campo: rete, limiti, servizio spento. */
  errore?: string;
  ok?: string;
  email?: string;
} | null;

const NON_ATTIVO: Stato = { errore: "Gli account non sono attivi su questo server." };
const TROPPI = "Troppi tentativi. Riprova fra qualche minuto.";

const schemaEmail = z.string().trim().toLowerCase().max(254).email();
// Solo la lunghezza: regole su maiuscole e simboli rendono le password più deboli, non più forti.
const schemaPassword = z.string().min(8).max(72);

const erroreEmail = (v: FormDataEntryValue | null) =>
  !String(v ?? "").trim() ? "Scrivi la tua email." : schemaEmail.safeParse(v).success ? undefined : "Questa email non è completa: manca qualcosa come nome@posta.it.";
const errorePassword = (v: FormDataEntryValue | null) => {
  const n = String(v ?? "").length;
  return n === 0 ? "Scegli una password." : n < 8 ? `Mancano ${8 - n === 1 ? "1 carattere" : `${8 - n} caratteri`}: ne servono almeno 8.` : n > 72 ? "Al massimo 72 caratteri." : undefined;
};
/** Null se nessun campo ha errori. */
const soloVeri = (e: Partial<Record<Campo, string | undefined>>) => (Object.values(e).some(Boolean) ? e : null);

// Accesso ------------------------------------------------------------------------------------------

export async function accedi(_: Stato, form: FormData): Promise<Stato> {
  if (!configurato()) return NON_ATTIVO;
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const errori = soloVeri({ email: erroreEmail(email), password: password ? undefined : "Scrivi la password." });
  if (errori) return { email, errori };

  const { error } = await (await db()).auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status === 429) return { email, errore: TROPPI };
    if (error.code === "invalid_credentials") return { email, errori: { password: "Email o password non corrette." } };
    if (error.code === "email_not_confirmed") return { email, errori: { email: "Email da confermare: apri il link che ti abbiamo mandato." } };
    console.error("accesso", error.status, error.code);
    return { email, errore: "Il server non risponde. Riprova fra poco." };
  }
  redirect(dopoAccesso(form.get("da")));
}

export async function registrati(_: Stato, form: FormData): Promise<Stato> {
  if (!configurato()) return NON_ATTIVO;
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const errori = soloVeri({
    email: erroreEmail(email),
    password: errorePassword(password),
    consenso: form.get("consenso") === "on" ? undefined : "Serve questa conferma per creare l’account.",
  });
  if (errori) return { email, errori };

  const { data, error } = await (await db()).auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${sito()}/auth/callback`, data: { consenso: new Date().toISOString() } },
  });
  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return { email, errori: { email: "Esiste già un account con questa email. Passa ad Accedi." } };
    }
    if (error.code === "weak_password") return { email, errori: { password: "È fra le password più usate. Scegline un’altra." } };
    if (error.code === "email_address_invalid") return { email, errori: { email: "Questa email non riceve posta. Usane un’altra." } };
    if (error.status === 429) return { email, errore: TROPPI };
    console.error("registrazione", error.status, error.code);
    return { email, errore: "Account non creato. Riprova fra poco." };
  }
  // Se la conferma via email è spenta su Supabase la sessione c'è già, altrimenti si aspetta il link.
  // Con un'email già iscritta la risposta è la stessa: da qui non si scopre chi ha un account.
  if (!data.session) return { email, ok: "conferma" };
  redirect(CASA);
}

/** Un altro link di conferma, per chi non ha trovato il primo o l'ha lasciato scadere. */
export async function rimanda(_: Stato, form: FormData): Promise<Stato> {
  if (!configurato()) return NON_ATTIVO;
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (erroreEmail(email)) return { errore: "Scrivi di nuovo la tua email." };
  const { error } = await (await db()).auth.resend({ type: "signup", email, options: { emailRedirectTo: `${sito()}/auth/callback` } });
  if (error) return { email, errore: error.status === 429 ? "Aspetta un minuto prima di chiederne un altro." : "Email non inviata. Riprova fra poco." };
  return { email, ok: "Inviata di nuovo." };
}

export async function recupera(_: Stato, form: FormData): Promise<Stato> {
  if (!configurato()) return NON_ATTIVO;
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const errori = soloVeri({ email: erroreEmail(email) });
  if (errori) return { email, errori };
  const { error } = await (await db()).auth.resetPasswordForEmail(email, { redirectTo: `${sito()}/auth/callback?next=/reset-password` });
  if (error) {
    if (error.status === 429) return { email, errore: "Hai appena chiesto un link. Aspetta un minuto e riprova." };
    console.error("recupero", error.status, error.code);
    return { email, errore: "Email non inviata. Riprova fra poco." };
  }
  return { email, ok: "inviata" };
}

/** Dopo il link di recupero: password nuova senza scrivere quella vecchia. Vale un'ora, lo dice il token firmato. */
export async function nuovaPassword(_: Stato, form: FormData): Promise<Stato> {
  const u = await richiediUtente();
  if (!u.recupero) return { errore: "Il link è scaduto. Chiedine un altro." };
  const errori = soloVeri({ password: errorePassword(form.get("password")) });
  if (errori) return { errori };
  const esito = await cambia(schemaPassword.parse(form.get("password")));
  if (esito) return { errori: { password: esito } };
  redirect(CASA);
}

/** Cambia la password e chiude le sessioni aperte altrove. Restituisce l'errore, se c'è. */
async function cambia(password: string): Promise<string | null> {
  const supabase = await db();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return "È uguale a quella di prima.";
    if (error.code === "weak_password") return "È fra le password più usate. Scegline un’altra.";
    console.error("cambio password", error.status, error.code);
    return "Password non cambiata. Riprova fra poco.";
  }
  await supabase.auth.signOut({ scope: "others" });
  return null;
}

export async function cambiaPassword(_: Stato, form: FormData): Promise<Stato> {
  const u = await richiediUtente();
  const attuale = String(form.get("attuale") ?? "");
  const errori = soloVeri({ attuale: attuale ? undefined : "Scrivi la password che usi ora.", password: errorePassword(form.get("password")) });
  if (errori) return { errori };
  const { error } = await (await db()).auth.signInWithPassword({ email: u.email, password: attuale });
  if (error) return error.status === 429 ? { errore: TROPPI } : { errori: { attuale: "Non è la password attuale." } };
  const esito = await cambia(schemaPassword.parse(form.get("password")));
  return esito ? { errori: { password: esito } } : { ok: "Password cambiata. Gli altri dispositivi sono usciti." };
}

export async function esci(): Promise<void> {
  if (configurato()) await (await db()).auth.signOut({ scope: "local" });
  redirect("/login");
}

export async function esciAltrove(): Promise<Stato> {
  await richiediUtente();
  const { error } = await (await db()).auth.signOut({ scope: "others" });
  return error ? { errore: "Non ha funzionato. Riprova." } : { ok: "Gli altri dispositivi sono usciti." };
}

export async function eliminaAccount(): Promise<Stato> {
  await richiediUtente();
  const supabase = await db();
  const { error } = await supabase.rpc("delete_account");
  if (error) {
    console.error("delete_account", error.code, error.message);
    return { errore: "Account non eliminato. Riprova." };
  }
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?addio=1");
}

// Profilo ------------------------------------------------------------------------------------------

type Modifica = { display_name?: string | null; goals?: string[]; biometric_prefs?: object; app_prefs?: object };

async function aggiorna(cambi: (p: Profilo) => Modifica): Promise<Stato> {
  const [u, p] = await Promise.all([richiediUtente(), profilo()]);
  const { error } = await (await db()).from("profiles").update(cambi(p)).eq("id", u.id);
  if (error) {
    console.error("profiles", error.code, error.message);
    return { errore: "Non salvato. Riprova." };
  }
  revalidatePath("/", "layout");
  return { ok: "Salvato." };
}

export async function salvaNome(_: Stato, form: FormData): Promise<Stato> {
  const nome = String(form.get("nome") ?? "").replace(/\s+/g, " ").trim();
  if (nome.length > 40) return { errori: { nome: "Al massimo 40 caratteri." } };
  return aggiorna(() => ({ display_name: nome || null }));
}

const biometria = (p: Profilo) => ({ eta: p.eta, sesso: p.sesso, sensibilita: p.sensibilita });

export async function salvaDati(_: Stato, form: FormData): Promise<Stato> {
  const eta = z.enum(FASCE).nullable().catch(null).parse(form.get("eta"));
  const sesso = z.enum(["m", "f", "n"]).catch("n").parse(form.get("sesso"));
  return aggiorna((p) => ({ biometric_prefs: { ...biometria(p), eta, sesso } }));
}

export async function salvaZone(_: Stato, form: FormData): Promise<Stato> {
  const scelte = form.getAll("zone");
  return aggiorna(() => ({ goals: ZONE_VISO.filter((z) => scelte.includes(z)) }));
}

export async function salvaSensibilita(_: Stato, form: FormData): Promise<Stato> {
  const scelte = form.getAll("sensibilita");
  const sensibilita = (Object.keys(SENSIBILITA) as Sensibilita[]).filter((s) => scelte.includes(s));
  return aggiorna((p) => ({ biometric_prefs: { ...biometria(p), sensibilita } }));
}

export async function salvaPorzioni(_: Stato, form: FormData): Promise<Stato> {
  const porzioni = form.get("porzioni") === "grammi" ? "grammi" : "ancore";
  return aggiorna((p) => ({ app_prefs: { porzioni, preferiti: p.preferiti } }));
}

export async function cambiaPreferito(id: string, dentro: boolean): Promise<Stato> {
  if (typeof id !== "string" || !/^[a-z0-9-]{1,80}$/.test(id)) return { errore: "Cibo non valido." };
  return aggiorna((p) => ({
    app_prefs: { porzioni: p.porzioni, preferiti: dentro ? [id, ...p.preferiti.filter((x) => x !== id)].slice(0, 60) : p.preferiti.filter((x) => x !== id) },
  }));
}

// Pasti --------------------------------------------------------------------------------------------

export async function eliminaPasto(id: string): Promise<Stato> {
  await richiediUtente();
  if (!z.uuid().safeParse(id).success) return { errore: "Pasto non valido." };
  const { error } = await (await db()).from("meals").delete().eq("id", id);
  if (error) {
    console.error("eliminazione pasto", error.code, error.message);
    return { errore: "Pasto non eliminato. Riprova." };
  }
  revalidatePath("/", "layout");
  return { ok: "Pasto eliminato." };
}
