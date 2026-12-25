import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import righe from "../data/prodotti.json";
import { analizza } from "./engine";
import { normalizza, PER_NOME, somma } from "./foods";
import { cercaProdotti, N_PRODOTTI, prodotto } from "./prodotti";

const tutti = righe.map((r) => prodotto(String(r[0]))!);

describe("prodotti confezionati", () => {
  it("ogni prodotto è unico, numeroso e poggia su un cibo base dell'archivio", () => {
    expect(N_PRODOTTI).toBeGreaterThan(15_000);
    expect(new Set(righe.map((r) => r[0])).size).toBe(N_PRODOTTI);
    expect(righe.filter((r) => !PER_NOME.has(String(r.at(-1))))).toEqual([]);
    expect(righe.filter((r) => /\b(casaling[oaie]|fatt[oaie] in casa)\b/i.test(String(r.at(-1))))).toEqual([]);
  });

  it("i valori per 100 g sono possibili", () => {
    const strani = tutti.filter(({ per100: n, porzione }) =>
      n.kcal > 905 || n.protein + n.carbs + n.fat + n.fiber > 107 || n.sugar > n.carbs || n.satFat > n.fat ||
      n.freeSugar > n.sugar + 1e-9 || n.dairyProtein > n.protein + 1e-9 || porzione < 5 || porzione > 500);
    expect(strani.map((p) => p.nome)).toEqual([]);
  });

  it("alcol e caffeina solo dove ci stanno", () => {
    const nomi = (f: (p: (typeof tutti)[number]) => boolean) => tutti.filter(f).map((p) => p.nome);
    expect(nomi((p) => /\b(acqua|kefir|latte|yogurt|riso|pasta|succo)\b/i.test(p.nome) && p.per100.alcohol > 0)).toEqual([]);
    expect(nomi((p) => /\b(kefir|riso|succo|tonno|senza caffeina)\b/i.test(p.nome) && !/ciocco|cacao/i.test(p.nome) && p.per100.caffeine > 0)).toEqual([]);
  });

  it("cerca per inizio di parola, senza accenti, e ignora i testi troppo corti", () => {
    expect(cercaProdotti("nutel")[0].nome).toMatch(/nutella/i);
    expect(cercaProdotti("nu")).toEqual([]);
    expect(cercaProdotti("coca zero").length).toBeGreaterThan(0);
    expect(prodotto("../../etc/passwd")).toBeUndefined();
    const nomi = cercaProdotti("nutella").map((p) => normalizza(`${p.nome} ${p.marca}`));
    expect(new Set(nomi).size).toBe(nomi.length);
  });

  it("copre supermercati e grandi marche italiane con ricerca veloce", () => {
    const t0 = performance.now();
    for (const q of [
      "esselunga yogurt",
      "lidl skyr",
      "conad biscotti",
      "coop pasta",
      "eurospin",
      "mulino bianco",
      "barilla",
      "despar",
      "aldi",
      "findus",
      "rio mare",
      "granarolo",
    ]) {
      expect(cercaProdotti(q, 10).length, q).toBeGreaterThan(0);
    }
    expect(performance.now() - t0).toBeLessThan(200);
    expect(tutti.filter((p) => /carrefour france/i.test(p.marca))).toEqual([]);
  });

  it("la crostata casalinga batte una crostata confezionata di marca nel motore", () => {
    const confezionate = cercaProdotti("crostata", 10);
    expect(confezionate.length).toBeGreaterThan(0);
    const casalinga = PER_NOME.get("Crostata casalinga")!;
    const votoCasa = analizza(somma([{ food: casalinga, grammi: casalinga.porzione }]), "merenda").punteggio;
    const votiInd = confezionate.map((p) => analizza(somma([{ food: p, grammi: Math.max(p.porzione, 80) }]), "merenda").punteggio);
    expect(votoCasa).toBeGreaterThan(Math.min(...votiInd));
  });
});
