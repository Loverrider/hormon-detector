import { z } from "zod";
import { inMisura, type Misurabile } from "./ancore";
import { type Food, PER_ID, somma } from "./foods";
import { applyManual, EMPTY, MANUALI, type ManualKey, NUTRIENT_KEYS, type Nutrients, sanitize } from "./nutrients";

/** Quante righe può avere un piatto: chi ne manda di più viene respinto. */
export const MAX_RIGHE = 40;

/** Un alimento nel piatto. `id` è il nome breve dell'archivio o un codice a barre; senza id l'ha riconosciuto l'AI. */
export type Riga = Misurabile & {
  chiave: string;
  id: string | null;
  grammi: number;
  per100: Nutrients;
  /** Misura scelta con un'ancora: "2 pugni". Si perde appena si ritoccano i grammi. */
  ancora?: string;
};

/** Un prodotto confezionato, come lo restituisce /api/cibi. */
export type Prodotto = { codice: string; nome: string; marca: string; porzione: number; per100: Nutrients };

export const nomeProdotto = (p: Pick<Prodotto, "nome" | "marca">) =>
  (p.marca && !p.nome.toLowerCase().includes(p.marca.toLowerCase()) ? `${p.nome}, ${p.marca}` : p.nome).slice(0, 80);

export const rigaDaCibo = (f: Food, grammi = f.porzione): Riga => ({
  chiave: f.id, id: f.id, nome: f.nome, categoria: f.categoria, porzione: f.porzione, pezzo: f.pezzo, per100: f.per100, grammi,
});
export const rigaDaProdotto = (p: Prodotto, grammi = p.porzione): Riga => ({
  chiave: p.codice, id: p.codice, nome: nomeProdotto(p), categoria: null, porzione: p.porzione, pezzo: p.porzione, per100: p.per100, grammi,
});
export const rigaLibera = (nome: string, grammi: number, per100: Nutrients): Riga => ({
  chiave: `ai-${nome.toLowerCase()}`, id: null, nome, categoria: null, porzione: grammi, pezzo: grammi, per100, grammi,
});

export const misuraDi = (r: Riga): string | null => r.ancora ?? inMisura(r, r.grammi);

// Rifiniture: quello che si aggiunge o si corregge sopra alla stima degli alimenti -------------------

export type Livello = { nome: string; misura: string; quanto: string; grammi: number };

export const SALE: Livello[] = [
  { nome: "Al naturale", misura: "0 pizzichi", quanto: "~0,5 g", grammi: 0.5 },
  { nome: "Salatura normale", misura: "½ cucchiaino", quanto: "~2 g", grammi: 2 },
  { nome: "Saporito, con salse", misura: "1 cucchiaino o salsa di soia", quanto: "~4–5 g", grammi: 4.5 },
  { nome: "Molto salato, fast food", misura: "Più di 1½ cucchiaini", quanto: "6 g o più", grammi: 6.5 },
];
export const ZUCCHERI: Livello[] = [
  { nome: "Nessuno", misura: "0 bustine", quanto: "0 g", grammi: 0 },
  { nome: "Leggero", misura: "1–2 bustine: caffè, yogurt", quanto: "5–10 g", grammi: 7.5 },
  { nome: "Moderato", misura: "3–5 bustine: succo, brioche", quanto: "15–25 g", grammi: 20 },
  { nome: "Alto", misura: "7 bustine o più: lattina di cola, dessert", quanto: "35 g o più", grammi: 37.5 },
];
/** Olio messo in più a tavola o in padella. Un cucchiaio sono 10 g. */
export const OLIO: Livello[] = [
  { nome: "Niente in più", misura: "0 giri", quanto: "0 g", grammi: 0 },
  { nome: "Un giro", misura: "½ cucchiaio", quanto: "~5 g", grammi: 5 },
  { nome: "Condito", misura: "1 cucchiaio", quanto: "~10 g", grammi: 10 },
  { nome: "Abbondante", misura: "2 cucchiai", quanto: "~20 g", grammi: 20 },
];

/** Il livello che somiglia di più a una quantità in grammi. */
export function livello(scala: Livello[], grammi: number): number {
  let i = 0;
  while (i < scala.length - 1 && grammi >= (scala[i].grammi + scala[i + 1].grammi) / 2) i++;
  return i;
}

export type Rifinitura = {
  sale?: number;
  zuccheri?: number;
  olio?: number;
  esatti?: Partial<Record<ManualKey, number>>;
};

const indice = z.number().int().min(0).max(3);
export const schemaRifinitura = z.strictObject({
  sale: indice.optional(),
  zuccheri: indice.optional(),
  olio: indice.optional(),
  esatti: z.partialRecord(z.enum(MANUALI.map((m) => m.key) as [ManualKey, ...ManualKey[]]), z.number().nonnegative().max(5000)).optional(),
});

const OLIVA: Pick<Food, "per100"> = PER_ID.get("olio-d-oliva")!;

/** I nutrienti del piatto com'è, prima di toccare sale e zuccheri. */
export const stimaBase = (righe: Pick<Riga, "per100" | "grammi">[], olio = 0): Nutrients => {
  const voci: { food: Pick<Food, "per100">; grammi: number }[] = righe.filter((r) => r.grammi > 0).map((r) => ({ food: r, grammi: r.grammi }));
  if (olio > 0) voci.push({ food: OLIVA, grammi: OLIO[olio].grammi });
  return voci.length ? somma(voci) : { ...EMPTY };
};

/** Stesso conto nel browser e sul server: alimenti, poi olio, sale, zuccheri e infine i valori esatti. */
export function totali(righe: Pick<Riga, "per100" | "grammi">[], r: Rifinitura = {}): Nutrients {
  let n = stimaBase(righe, r.olio);
  if (r.sale !== undefined) n = { ...n, salt: SALE[r.sale].grammi };
  if (r.zuccheri !== undefined) {
    const d = ZUCCHERI[r.zuccheri].grammi - n.freeSugar;
    // Con zero bustine gli zuccheri della frutta e del latte restano.
    n = { ...n, freeSugar: n.freeSugar + d, sugar: n.sugar + d, carbs: n.carbs + d, kcal: Math.max(0, n.kcal + 4 * d), gi: n.carbs > 0 ? n.gi : 65 };
  }
  n = sanitize(n);
  return r.esatti && Object.keys(r.esatti).length ? applyManual(n, r.esatti) : n;
}

/** "Carbonara, mela e caffè": il nome del pasto si ricava da quello che c'è dentro. */
export function nomePasto(righe: Pick<Riga, "nome" | "grammi">[]): string {
  const nomi = righe.filter((r) => r.grammi > 0).map((r, i) => (i ? r.nome.charAt(0).toLowerCase() + r.nome.slice(1) : r.nome));
  if (nomi.length === 0) return "Valori inseriti a mano";
  if (nomi.length === 1) return nomi[0].slice(0, 120);
  const primi = nomi.slice(0, 3);
  const testo = nomi.length > 3 ? `${primi.join(", ")} e altro` : `${primi.slice(0, -1).join(", ")} e ${primi.at(-1)}`;
  return testo.slice(0, 120);
}

// Quello che il browser manda al server ----------------------------------------------------------------

const grammi = z.number().positive().max(3000);
const ancora = z.string().min(1).max(60).optional();
const nutrienti = z.strictObject(Object.fromEntries(NUTRIENT_KEYS.map((k) => [k, z.number().nonnegative()])) as Record<keyof Nutrients, z.ZodNumber>);

export const schemaVoce = z.union([
  z.strictObject({ id: z.string().regex(/^[a-z0-9-]{1,80}$/), grammi, ancora }),
  z.strictObject({ nome: z.string().trim().min(1).max(80), grammi, ancora, per100: nutrienti }),
]);
export type VoceInviata = z.infer<typeof schemaVoce>;

export const daInviare = (r: Riga): VoceInviata =>
  r.id
    ? { id: r.id, grammi: r.grammi, ...(r.ancora && { ancora: r.ancora }) }
    : { nome: r.nome, grammi: r.grammi, per100: r.per100, ...(r.ancora && { ancora: r.ancora }) };

/** In 100 g non ci stanno più di 100 g di niente. */
export function sanitize100(n: Partial<Record<keyof Nutrients, unknown>>): Nutrients {
  const x = sanitize(n);
  const cento: (keyof Nutrients)[] = ["protein", "carbs", "sugar", "freeSugar", "fiber", "fat", "satFat", "salt", "alcohol", "dairyProtein"];
  for (const k of cento) x[k] = Math.min(100, x[k]);
  x.kcal = Math.min(900, x.kcal);
  return x;
}

/**
 * Dagli id ai nutrienti. I valori dei cibi noti si leggono sempre dall'archivio, mai dal browser;
 * quello che non esiste viene scartato. Le righe dell'AI passano dai limiti di sanitize100.
 */
export function risolvi(voci: VoceInviata[], prodotto: (codice: string) => Prodotto | undefined): Riga[] {
  return voci.flatMap((v) => {
    if (!("id" in v)) return [{ ...rigaLibera(v.nome, v.grammi, sanitize100(v.per100)), ancora: v.ancora }];
    const cibo = PER_ID.get(v.id);
    if (cibo) return [{ ...rigaDaCibo(cibo, v.grammi), ancora: v.ancora }];
    const p = prodotto(v.id);
    return p ? [{ ...rigaDaProdotto(p, v.grammi), ancora: v.ancora }] : [];
  });
}
