import { z } from "zod";
import { type Food, PER_NOME, somma, type Voce } from "./foods";
import type { Nutrients } from "./nutrients";

/** Quante righe può avere un pasto: chi ne manda di più viene respinto. */
export const MAX_VOCI = 40;

/** Le righe che il browser manda insieme al testo: nome dell'archivio oppure codice di un prodotto. */
export const schemaVoci = z
  .array(
    z.union([
      z.strictObject({ nome: z.string().min(1).max(80), grammi: z.number().positive().max(3000) }),
      z.strictObject({ codice: z.string().regex(/^\d{8,14}$/), grammi: z.number().positive().max(3000) }),
    ]),
  )
  .max(MAX_VOCI);
export type VoceInviata = z.infer<typeof schemaVoci>[number];

/** Un prodotto confezionato, come lo restituisce /api/cibi. */
export type Prodotto = { codice: string; nome: string; marca: string; porzione: number; per100: Nutrients };

/**
 * Dai nomi e dai codici ai nutrienti. Il browser manda solo cosa e quanto: i valori si
 * leggono sempre qui, dall'archivio, e quello che non esiste viene scartato.
 */
export function risolvi(voci: VoceInviata[], prodotto: (codice: string) => Prodotto | undefined): { voci: Voce[]; nutrienti: Nutrients } {
  const note = voci.flatMap((v): { nome: string; food: Pick<Food, "per100">; grammi: number }[] => {
    if ("codice" in v) {
      const p = prodotto(v.codice);
      return p ? [{ nome: nomeProdotto(p), food: p, grammi: v.grammi }] : [];
    }
    const food = PER_NOME.get(v.nome);
    return food ? [{ nome: food.nome, food, grammi: v.grammi }] : [];
  });
  return { voci: note.map(({ nome, grammi }) => ({ nome, grammi })), nutrienti: somma(note) };
}

export const nomeProdotto = (p: Pick<Prodotto, "nome" | "marca">) =>
  (p.marca && !p.nome.toLowerCase().includes(p.marca.toLowerCase()) ? `${p.nome}, ${p.marca}` : p.nome).slice(0, 80);
