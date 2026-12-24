import { type Analisi, analizza, type Fascia, type Sesso } from "./engine";
import { type Food, FOODS } from "./foods";
import { inMisura, type Misurabile } from "./ancore";
import type { Momento, Nutrients } from "./nutrients";
import { stimaBase } from "./piatto";

/** Quello che del profilo cambia il calcolo. */
export type Taratura = { sesso: Sesso; zone: string[]; eta: Fascia | null };

/** L'effetto di un cibo da solo, a metà giornata. */
export function esamina(f: { nome: string; per100: Nutrients }, grammi: number, t: Taratura, momento: Momento = "pranzo"): Analisi {
  const a = analizza(stimaBase([{ per100: f.per100, grammi }]), momento, t.sesso, t.zone, t.eta);
  // L'acqua non ha nutrienti da contare, ma il suo effetto sull'ADH è noto.
  return f.nome === "Acqua" ? { ...a, ormoni: a.ormoni.map((o) => (o.id === "adh" ? { ...o, valore: 40, livello: "giu" } : o)) } : a;
}

export const votoCibo = (f: Food, t: Taratura) => esamina(f, f.porzione, t).punteggio;

/** "1 piatto, 90 g": prima la misura che si riconosce, poi i grammi. */
export const quantita = (m: Misurabile, grammi: number) => {
  const g = `${grammi.toLocaleString("it-IT", { maximumFractionDigits: 1 })} g`;
  const misura = inMisura(m, grammi);
  return misura ? `${misura}, ${g}` : g;
};

export type VoceElenco = { id: string; nome: string; sotto: string; voto: number; categoria: string };

const SOLI = new Set(["grassi", "salse"]);
/** I cibi con il voto più basso o più alto in una porzione. Oli e salse non si mangiano da soli: restano fuori. */
export function estremi(t: Taratura, verso: "bassi" | "alti", quanti = 40): { f: Food; voto: number }[] {
  return FOODS.filter((f) => !SOLI.has(f.categoria) && f.per100.kcal > 0)
    .map((f) => ({ f, voto: votoCibo(f, t) }))
    .sort((a, b) => (verso === "bassi" ? a.voto - b.voto : b.voto - a.voto) || a.f.nome.localeCompare(b.f.nome, "it"))
    .slice(0, quanti);
}
