import { HORMONE_ORDER, HORMONES } from "./content";
import type { Analisi, AreaId, AreaResult, HormoneId, HormoneResult } from "./engine";

/** Quello che serve per fare le medie: niente altro del pasto. */
export type Misurato = { giorno: string; voto: number; kcal: number; analisi: Analisi };

export const media = (l: number[]): number | null => (l.length ? Math.round(l.reduce((s, x) => s + x, 0) / l.length) : null);

/** Il livello di una media: va su o giù solo se si muove davvero. Il segno del valore dice se conviene, non dove va. */
export function livelloDi(id: HormoneId, valore: number): HormoneResult["livello"] {
  if (Math.abs(valore) < 12) return "stabile";
  return id === "igf1" || valore * HORMONES[id].verso > 0 ? "su" : "giu";
}

export type OrmoneMedio = Pick<HormoneResult, "id" | "valore" | "livello">;

export function mediaOrmoni(pasti: Pick<Misurato, "analisi">[]): OrmoneMedio[] {
  return HORMONE_ORDER.map((id) => {
    const valore = media(pasti.map((p) => p.analisi.ormoni.find((o) => o.id === id)?.valore ?? 0)) ?? 0;
    return { id, valore, livello: livelloDi(id, valore) };
  });
}

export function mediaZone(pasti: Pick<Misurato, "analisi">[], zone: readonly AreaId[]): Pick<AreaResult, "id" | "valore">[] {
  return zone.map((id) => ({ id, valore: media(pasti.map((p) => p.analisi.aree.find((a) => a.id === id)?.valore ?? 0)) ?? 0 }));
}

export type Giornata = { giorno: string; pasti: number; kcal: number; voto: number | null };

export const giornate = (giorni: string[], pasti: Pick<Misurato, "giorno" | "voto" | "kcal">[]): Giornata[] =>
  giorni.map((giorno) => {
    const suoi = pasti.filter((p) => p.giorno === giorno);
    return { giorno, pasti: suoi.length, kcal: Math.round(suoi.reduce((s, p) => s + p.kcal, 0)), voto: media(suoi.map((p) => p.voto)) };
  });

/** Giorni segnati per intero ma con pochissima energia: qui l'aspetto peggiora, non migliora. */
export const pocaEnergia = (g: Giornata[]): boolean => g.filter((x) => x.pasti >= 3 && x.kcal < 1200).length >= 2;
