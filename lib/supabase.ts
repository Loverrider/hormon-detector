import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Sesso } from "./engine";
import type { Momento, Nutrients } from "./nutrients";

export const configurato = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);

/** Il browser non parla mai con Supabase: i cookie di sessione possono essere httpOnly. */
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

export async function db() {
  const store = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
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

export type Utente = { id: string; email: string };

export const utente = cache(async (): Promise<Utente | null> => {
  if (!configurato()) return null;
  const { data } = await (await db()).auth.getClaims();
  const c = data?.claims;
  return c?.sub ? { id: c.sub, email: typeof c.email === "string" ? c.email : "" } : null;
});

export async function richiediUtente(): Promise<Utente> {
  const u = await utente();
  if (!u) redirect("/login");
  return u;
}

export type Profilo = { sesso: Sesso; obiettivi: string[] };

export const profilo = cache(async (): Promise<Profilo> => {
  const { data } = await (await db()).from("hd_profiles").select("sesso, obiettivi").maybeSingle();
  return { sesso: (data?.sesso as Sesso) ?? "n", obiettivi: (data?.obiettivi as string[]) ?? [] };
});

export type Note = { commento?: string; consigli?: string[]; sicurezza?: "alta" | "media" | "bassa" };

export type Pasto = {
  id: string;
  created_at: string;
  nome: string;
  descrizione: string | null;
  momento: Momento;
  fonte: "ai" | "archivio" | "manuale";
  nutrienti: Nutrients;
  alimenti: { nome: string; grammi: number }[];
  note: Note;
  miniatura: string | null;
};
