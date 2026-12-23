"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AREA_ORDER } from "@/lib/content";
import { configurato, db, richiediUtente } from "@/lib/supabase";

export type Stato = { errore?: string; ok?: string; email?: string } | null;

const NON_ATTIVO = "Gli account non sono ancora attivi su questo sito. Intanto puoi usare la prova nella home.";

const credenziali = z.object({
  email: z.string().trim().toLowerCase().email("Scrivi un'email valida.").max(254),
  password: z.string().min(8, "La password deve avere almeno 8 caratteri.").max(72, "Password troppo lunga."),
});

export async function accedi(_: Stato, form: FormData): Promise<Stato> {
  if (!configurato()) return { errore: NON_ATTIVO };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const supabase = await db();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: String(form.get("password") ?? ""),
  });
  if (error) {
    return {
      email,
      errore:
        error.status === 429
          ? "Troppi tentativi. Aspetta qualche minuto e riprova."
          : error.code === "invalid_credentials"
            ? "Email o password non corrette."
            : "Accesso non riuscito. Riprova fra poco.",
    };
  }
  redirect("/app");
}

export async function registrati(_: Stato, form: FormData): Promise<Stato> {
  if (!configurato()) return { errore: NON_ATTIVO };
  const dati = credenziali.safeParse({ email: form.get("email"), password: form.get("password") });
  const email = String(form.get("email") ?? "");
  if (!dati.success) return { email, errore: dati.error.issues[0].message };
  if (form.get("consenso") !== "on") {
    return { email, errore: "Per creare l'account serve il consenso qui sopra." };
  }

  const h = await headers();
  const res = await fetch(`${process.env.SUPABASE_URL}/functions/v1/hd-signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: process.env.SUPABASE_PUBLISHABLE_KEY!,
      "x-hd-secret": process.env.HD_SIGNUP_SECRET ?? "",
    },
    body: JSON.stringify({
      ...dati.data,
      ip: h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim(),
    }),
    cache: "no-store",
  }).catch(() => null);

  if (!res?.ok) {
    const codice = res ? ((await res.json().catch(() => null))?.error as string | undefined) : undefined;
    const messaggi: Record<string, string> = {
      email_esistente: "Esiste già un account con questa email. Accedi.",
      password_debole: "Password troppo semplice: scegline una più lunga.",
      troppi_tentativi: "Troppe iscrizioni da questa rete. Riprova fra un'ora.",
      email: "Scrivi un'email valida.",
    };
    if (!codice || !messaggi[codice]) console.error("hd-signup", res?.status, codice);
    return { email, errore: messaggi[codice ?? ""] ?? "Registrazione non riuscita. Riprova fra poco." };
  }

  const { error } = await (await db()).auth.signInWithPassword(dati.data);
  if (error) return { email, ok: "Account creato. Ora puoi accedere." };
  redirect("/app");
}

export async function esci() {
  if (configurato()) await (await db()).auth.signOut({ scope: "local" });
  redirect("/");
}

export async function eliminaPasto(id: string) {
  await richiediUtente();
  if (!z.uuid().safeParse(id).success) return;
  await (await db()).from("hd_meals").delete().eq("id", id);
  revalidatePath("/app", "layout");
  redirect("/app/diario");
}

export async function salvaProfilo(_: Stato, form: FormData): Promise<Stato> {
  const u = await richiediUtente();
  const sesso = z.enum(["m", "f", "n"]).catch("n").parse(form.get("sesso"));
  const obiettivi = AREA_ORDER.filter((a) => form.getAll("obiettivi").includes(a));
  const { error } = await (await db())
    .from("hd_profiles")
    .upsert({ id: u.id, sesso, obiettivi, updated_at: new Date().toISOString() });
  if (error) return { errore: "Non sono riuscito a salvare. Riprova." };
  revalidatePath("/app", "layout");
  return { ok: "Salvato. I punteggi ora tengono conto dei tuoi obiettivi." };
}

export async function cambiaPassword(_: Stato, form: FormData): Promise<Stato> {
  const u = await richiediUtente();
  const nuova = credenziali.shape.password.safeParse(form.get("nuova"));
  if (!nuova.success) return { errore: nuova.error.issues[0].message };
  const supabase = await db();
  const { error: sbagliata } = await supabase.auth.signInWithPassword({
    email: u.email,
    password: String(form.get("attuale") ?? ""),
  });
  if (sbagliata) return { errore: "La password attuale non è corretta." };
  const { error } = await supabase.auth.updateUser({ password: nuova.data });
  if (error) {
    return {
      errore:
        error.code === "same_password"
          ? "La nuova password è uguale a quella attuale."
          : "Password non aggiornata. Provane una più lunga.",
    };
  }
  return { ok: "Password aggiornata." };
}

export async function eliminaAccount(_: Stato, form: FormData): Promise<Stato> {
  await richiediUtente();
  if (String(form.get("conferma") ?? "").trim().toUpperCase() !== "ELIMINA") {
    return { errore: "Scrivi ELIMINA per confermare." };
  }
  const supabase = await db();
  const { error } = await supabase.rpc("hd_delete_account");
  if (error) {
    console.error("hd_delete_account", error.code, error.message);
    return { errore: "Non sono riuscito a eliminare l'account. Riprova." };
  }
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
