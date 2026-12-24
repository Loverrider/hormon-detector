import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { configurato, supabaseChiave, supabaseUrl } from "./ambiente";
import { FASCE, type Fascia, type Sesso } from "./engine";
import { conScadenza } from "./scadenza";
import { SENSIBILITA, type Sensibilita } from "./sensibilita";
import { type ZonaId, ZONE_VISO } from "./zone";

export { configurato };

/** Il browser non parla mai con Supabase: i cookie di sessione possono essere httpOnly. */
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

export async function db() {
  const store = await cookies();
  return createServerClient(supabaseUrl(), supabaseChiave(), {
    global: { fetch: conScadenza },
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (lista) => {
        try {
          for (const { name, value, options } of lista) store.set(name, value, options);
        } catch {
          // Nei Server Component i cookie sono in sola lettura: li rinnova proxy.ts.
        }
      },
    },
  });
}

export type Utente = {
  id: string;
  email: string;
  /** Entrato da un link di recupero nell'ultima ora: può scegliere una password senza scrivere quella vecchia. */
  recupero: boolean;
  /** Da quando dura questa sessione. */
  dal: Date | null;
};

const UN_ORA = 3600;

export const utente = cache(async (): Promise<Utente | null> => {
  // Prima di tutto i cookie: così una pagina riservata non può mai diventare un file statico.
  await cookies();
  if (!configurato()) return null;
  const { data } = await (await db()).auth.getClaims();
  const c = data?.claims;
  if (!c?.sub) return null;
  const amr = (Array.isArray(c.amr) ? c.amr : []) as { method?: string; timestamp?: number }[];
  const adesso = Date.now() / 1000;
  const inizio = Math.min(...amr.map((a) => a.timestamp ?? Infinity));
  return {
    id: c.sub,
    email: typeof c.email === "string" ? c.email : "",
    recupero: amr.some((a) => a.method === "recovery" && adesso - (a.timestamp ?? 0) < UN_ORA),
    dal: Number.isFinite(inizio) ? new Date(inizio * 1000) : null,
  };
});

export async function richiediUtente(): Promise<Utente> {
  const u = await utente();
  if (!u) redirect("/login");
  return u;
}

/** Lo chiede a Supabase: nel token non c'è un dato di cui fidarsi. */
export async function emailVerificata(): Promise<boolean> {
  const { data } = await (await db()).auth.getUser();
  return Boolean(data.user?.email_confirmed_at);
}

export type Profilo = {
  nome: string | null;
  eta: Fascia | null;
  sesso: Sesso;
  zone: ZonaId[];
  sensibilita: Sensibilita[];
  porzioni: "ancore" | "grammi";
  preferiti: string[];
};

const SENSIBILI = Object.keys(SENSIBILITA) as [Sensibilita, ...Sensibilita[]];
export const schemaBiometria = z.object({
  eta: z.enum(FASCE).nullable().catch(null),
  sesso: z.enum(["m", "f", "n"]).catch("n"),
  sensibilita: z.array(z.enum(SENSIBILI)).catch([]),
});
export const schemaPreferenze = z.object({
  porzioni: z.enum(["ancore", "grammi"]).catch("ancore"),
  preferiti: z.array(z.string().regex(/^[a-z0-9-]{1,80}$/)).max(60).catch([]),
});

export const profilo = cache(async (): Promise<Profilo> => {
  const { data, error } = await (await db()).from("profiles").select("display_name, biometric_prefs, goals, app_prefs").maybeSingle();
  if (error) throw new Error(`profiles: ${error.code}`);
  return {
    nome: (data?.display_name as string | null) ?? null,
    ...schemaBiometria.parse(data?.biometric_prefs ?? {}),
    zone: ZONE_VISO.filter((z) => (data?.goals as string[] | undefined)?.includes(z)),
    ...schemaPreferenze.parse(data?.app_prefs ?? {}),
  };
});
