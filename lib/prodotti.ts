import "server-only";
import righe from "../data/prodotti.json";
import { normalizza, PER_NOME } from "./foods";
import { EMPTY, type Nutrients, sanitize } from "./nutrients";
import type { Prodotto } from "./piatto";

/**
 * Prodotti confezionati più scansionati in Italia, da Open Food Facts (licenza ODbL).
 * Li prepara scripts/prodotti.mjs: codice, nome, marca, porzione, valori dell'etichetta per 100 g,
 * quota ultra-processata, alcol (g), caffeina (mg) e il cibo dell'archivio da cui prendere quello che l'etichetta non dice.
 */
type Riga = [
  codice: string, nome: string, marca: string, porzione: number,
  kcal: number, proteine: number, carboidrati: number, zuccheri: number, fibre: number, grassi: number, saturi: number, sale: number,
  upf: number, alcol: number, caffeina: number, modello: string,
];

function per100([, , , , kcal, protein, carbs, sugar, fiber, fat, satFat, salt, upf, alcohol, caffeine, modello]: Riga): Nutrients {
  const m = PER_NOME.get(modello)?.per100 ?? EMPTY;
  // Gli zuccheri liberi e le proteine del latte seguono le quote del cibo simile.
  const quota = (x: number, tot: number) => (tot > 0 ? Math.min(1, x / tot) : 0);
  return sanitize({
    ...m, kcal, protein, carbs, sugar, fiber, fat, satFat, salt, upf, alcohol, caffeine,
    freeSugar: sugar * quota(m.freeSugar, m.sugar),
    dairyProtein: protein * quota(m.dairyProtein, m.protein),
  });
}

const PRODOTTI = (righe as unknown as Riga[]).map((r) => ({
  riga: r,
  cerca: ` ${normalizza(`${r[1]} ${r[2]}`).replace(/[^a-z0-9%]+/g, " ")}`,
}));
const PER_CODICE = new Map(PRODOTTI.map((p) => [p.riga[0], p.riga]));

const apri = (r: Riga): Prodotto => ({ codice: r[0], nome: r[1], marca: r[2], porzione: r[3], per100: per100(r) });

export const N_PRODOTTI = PRODOTTI.length;

export function prodotto(codice: string): Prodotto | undefined {
  const r = PER_CODICE.get(codice);
  return r && apri(r);
}

/** Tutte le parole devono iniziare una parola del nome o della marca. L'ordine è quello di popolarità. */
export function cercaProdotti(testo: string, quanti = 6): Prodotto[] {
  const parole = normalizza(testo.slice(0, 60)).split(/[^a-z0-9%]+/).filter(Boolean);
  if (parole.join("").length < 3) return [];
  const out: Prodotto[] = [];
  for (const { riga, cerca } of PRODOTTI) {
    if (!parole.every((w) => cerca.includes(` ${w}`))) continue;
    // Stesso nome e una delle due schede senza marca: è lo stesso prodotto.
    const nome = normalizza(riga[1]);
    if (out.some((x) => normalizza(x.nome) === nome && (!x.marca || !riga[2]))) continue;
    out.push(apri(riga));
    if (out.length === quanti) break;
  }
  return out;
}
