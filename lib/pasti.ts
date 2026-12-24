import "server-only";
import { cache } from "react";
import { z } from "zod";
import { giorno, ora } from "./date";
import type { Analisi } from "./engine";
import { type Nutrients, sanitize } from "./nutrients";
import { PER_ID } from "./foods";
import { type Riga, rigaDaCibo, rigaDaProdotto, rigaLibera, type Rifinitura, sanitize100, schemaRifinitura } from "./piatto";
import { prodotto } from "./prodotti";
import type { Slot } from "./slot";
import { db } from "./supabase";

export type Note = { commento?: string; consigli?: string[]; sicurezza?: "alta" | "media" | "bassa" };
export const schemaNote = z.strictObject({
  commento: z.string().max(600).optional(),
  consigli: z.array(z.string().max(300)).max(3).optional(),
  sicurezza: z.enum(["alta", "media", "bassa"]).optional(),
});

/** Un pasto come serve negli elenchi: il voto è quello salvato, non si ricalcola. */
export type PastoBreve = { id: string; giorno: string; slot: Slot; ora: string; nome: string; voto: number; miniatura: string | null };
/** Un pasto con quello che serve alle medie. */
export type PastoLetto = PastoBreve & { analisi: Analisi; kcal: number };
export type PastoIntero = PastoLetto & { righe: Riga[]; rifinitura: Rifinitura; nutrienti: Nutrients; note: Note };

const BREVE = "id, logged_date, meal_slot, logged_at, name, total_score, thumbnail";
type RigaDb = {
  id: string; logged_date: string; meal_slot: Slot; logged_at: string; name: string; total_score: number; thumbnail: string | null;
  nutrients_json: Nutrients; hormone_snapshot_json: Analisi["ormoni"]; face_snapshot_json: Analisi["aree"];
  modifiers_json: unknown; notes: unknown; meal_items: AlimentoDb[];
};
type AlimentoDb = {
  position: number; food_id: string | null; custom_name: string | null; quantity_grams: number;
  household_anchor_label: string | null; modifiers_json: { per100?: Nutrients };
};

const breve = (r: RigaDb): PastoBreve => ({
  id: r.id, giorno: r.logged_date, slot: r.meal_slot, ora: ora(new Date(r.logged_at)), nome: r.name, voto: r.total_score, miniatura: r.thumbnail,
});
const letto = (r: RigaDb): PastoLetto => ({
  ...breve(r),
  kcal: r.nutrients_json.kcal,
  analisi: { punteggio: r.total_score, ormoni: r.hormone_snapshot_json, aree: r.face_snapshot_json },
});

function rigaDa(a: AlimentoDb): Riga | null {
  const grammi = Number(a.quantity_grams);
  const ancora = a.household_anchor_label ?? undefined;
  const cibo = a.food_id ? PER_ID.get(a.food_id) : undefined;
  if (cibo) return { ...rigaDaCibo(cibo, grammi), ancora };
  const p = a.food_id ? prodotto(a.food_id) : undefined;
  if (p) return { ...rigaDaProdotto(p, grammi), ancora };
  // Un cibo tolto dall'archivio resta leggibile con i valori salvati insieme alla riga.
  return a.modifiers_json.per100 ? { ...rigaLibera(a.custom_name ?? "Alimento", grammi, sanitize100(a.modifiers_json.per100)), ancora } : null;
}

const fallito = (cosa: string, e: { code?: string; message?: string }) => {
  console.error(cosa, e.code, e.message);
  return new Error(cosa);
};

/** I pasti fra due giorni compresi, dal più vecchio. */
export async function pastiFra(da: string, a: string): Promise<PastoLetto[]> {
  const { data, error } = await (await db())
    .from("meals")
    .select(`${BREVE}, nutrients_json, hormone_snapshot_json, face_snapshot_json`)
    .gte("logged_date", da)
    .lte("logged_date", a)
    .order("logged_at", { ascending: true })
    .limit(500);
  if (error) throw fallito("lettura pasti", error);
  return (data as unknown as RigaDb[]).map(letto);
}

const INTERO = "*, meal_items(position, food_id, custom_name, quantity_grams, household_anchor_label, modifiers_json)";
const intero = (r: RigaDb): PastoIntero => ({
  ...letto(r),
  nutrienti: sanitize(r.nutrients_json),
  rifinitura: schemaRifinitura.catch({}).parse(r.modifiers_json),
  note: schemaNote.catch({}).parse(r.notes),
  righe: [...r.meal_items].sort((x, y) => x.position - y.position).flatMap((x) => rigaDa(x) ?? []),
});

export const pasto = cache(async (id: string): Promise<PastoIntero | null> => {
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await (await db()).from("meals").select(INTERO).eq("id", id).maybeSingle();
  if (error) throw fallito("lettura pasto", error);
  return data ? intero(data as unknown as RigaDb) : null;
});

/** Tutto il diario, a blocchi: per l'esportazione. */
export async function tuttiIPasti(): Promise<PastoIntero[]> {
  const supabase = await db();
  const out: PastoIntero[] = [];
  for (let da = 0; ; da += 200) {
    const { data, error } = await supabase.from("meals").select(INTERO).order("logged_at", { ascending: true }).range(da, da + 199);
    if (error) throw fallito("esportazione", error);
    out.push(...(data as unknown as RigaDb[]).map(intero));
    if (data.length < 200) return out;
  }
}

/** Gli ultimi cibi usati, senza doppioni, dal più recente. */
export async function recenti(quanti = 12): Promise<string[]> {
  const { data } = await (await db())
    .from("meals")
    .select("logged_at, meal_items(food_id)")
    .order("logged_at", { ascending: false })
    .limit(20);
  const id = (data as unknown as { meal_items: { food_id: string | null }[] }[] | null)?.flatMap((m) => m.meal_items.flatMap((x) => x.food_id ?? [])) ?? [];
  return [...new Set(id)].slice(0, quanti);
}

/** Quanti pasti e quanti giorni diversi ci sono nel diario. */
export async function conteggi(): Promise<{ pasti: number; giorni: number; ultimo: string | null }> {
  const { data, count, error } = await (await db())
    .from("meals")
    .select("logged_date", { count: "exact" })
    .order("logged_date", { ascending: false })
    .limit(1000);
  if (error) throw fallito("conteggio pasti", error);
  const date = (data as { logged_date: string }[]).map((x) => x.logged_date);
  return { pasti: count ?? date.length, giorni: new Set(date).size, ultimo: date[0] ?? null };
}

export const oggi = () => giorno(new Date());
