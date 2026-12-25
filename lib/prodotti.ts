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

const pulisciChiave = (s: string) => normalizza(s).replace(/[^a-z0-9%]+/g, " ").trim();

const PRODOTTI = (righe as unknown as Riga[]).map((r, indice) => {
  const nome = pulisciChiave(r[1]);
  const marca = pulisciChiave(r[2]);
  return {
    riga: r,
    indice,
    nome,
    marca,
    chiave: `${nome} ${marca}`.trim(),
    cerca: ` ${nome} ${marca} `,
  };
});
const PER_CODICE = new Map(PRODOTTI.map((p) => [p.riga[0], p.riga]));

const apri = (r: Riga): Prodotto => ({ codice: r[0], nome: r[1], marca: r[2], porzione: r[3], per100: per100(r) });

export const N_PRODOTTI = PRODOTTI.length;

export function prodotto(codice: string): Prodotto | undefined {
  const r = PER_CODICE.get(codice);
  return r && apri(r);
}

/** Tutte le parole devono iniziare una parola del nome o della marca. Fra match simili vince la popolarità. */
export function cercaProdotti(testo: string, quanti = 6): Prodotto[] {
  const parole = pulisciChiave(testo.slice(0, 60)).split(" ").filter(Boolean);
  if (parole.join("").length < 3) return [];
  const q = parole.join(" ");
  const limitePool = Math.max(quanti * 8, 80);
  const candidati: { p: (typeof PRODOTTI)[number]; punti: number }[] = [];
  for (const p of PRODOTTI) {
    if (!parole.every((w) => p.cerca.includes(` ${w}`))) continue;
    let punti = 0;
    if (p.nome === q || p.marca === q) punti += 4;
    else if (p.nome.startsWith(q) || p.marca.startsWith(q)) punti += 2;
    if (p.marca && parole.length > 1) {
      const inMarca = parole.some((w) => ` ${p.marca} `.includes(` ${w}`));
      const inNome = parole.some((w) => ` ${p.nome} `.includes(` ${w}`));
      if (inMarca && inNome) punti += 2;
    }
    if (p.riga[2]) punti += 0.5;
    candidati.push({ p, punti });
    if (candidati.length === limitePool) break;
  }
  candidati.sort((a, b) => b.punti - a.punti || a.p.indice - b.p.indice);
  const out: Prodotto[] = [];
  const visteChiavi = new Set<string>();
  for (const { p } of candidati) {
    if (visteChiavi.has(p.chiave)) continue;
    if (out.some((x) => pulisciChiave(x.nome) === p.nome && (!x.marca || !p.riga[2]))) continue;
    visteChiavi.add(p.chiave);
    out.push(apri(p.riga));
    if (out.length === quanti) break;
  }
  return out;
}
