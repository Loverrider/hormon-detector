import { expect, test } from "vitest";
import { HORMONE_ORDER } from "./content";
import { analizza } from "./engine";
import { somma, PER_NOME } from "./foods";
import { giornate, livelloDi, media, mediaOrmoni, mediaZone, pocaEnergia } from "./medie";

const pasto = (giorno: string, nome: string, grammi: number) => {
  const n = somma([{ food: PER_NOME.get(nome)!, grammi }]);
  const analisi = analizza(n, "pranzo");
  return { giorno, voto: analisi.punteggio, kcal: n.kcal, analisi };
};

test("una media senza dati non è zero", () => {
  expect(media([])).toBeNull();
  expect(media([1, 2])).toBe(2);
});

test("con un pasto solo la media è quel pasto", () => {
  const p = pasto("2026-12-24", "Cola", 330);
  const m = mediaOrmoni([p]);
  expect(m.map((o) => o.id)).toEqual(HORMONE_ORDER);
  for (const o of m) {
    const vero = p.analisi.ormoni.find((x) => x.id === o.id)!;
    expect(o.valore, o.id).toBe(vero.valore);
    expect(o.livello, o.id).toBe(vero.livello);
  }
  expect(mediaZone([p], ["pelle"])).toEqual([{ id: "pelle", valore: p.analisi.aree.find((a) => a.id === "pelle")!.valore }]);
});

test("la freccia dice dove va l'ormone, non se conviene", () => {
  expect(livelloDi("cortisolo", -40)).toBe("su");
  expect(livelloDi("cortisolo", 40)).toBe("giu");
  expect(livelloDi("testosterone", -40)).toBe("giu");
  expect(livelloDi("testosterone", 5)).toBe("stabile");
});

test("le giornate senza pasti restano vuote", () => {
  const g = giornate(["2026-12-23", "2026-12-24"], [pasto("2026-12-24", "Mela", 180)]);
  expect(g[0]).toEqual({ giorno: "2026-12-23", pasti: 0, kcal: 0, voto: null });
  expect(g[1].pasti).toBe(1);
});

test("l'avviso sulla poca energia vuole due giorni completi", () => {
  const g = (pasti: number, kcal: number) => ({ giorno: "x", pasti, kcal, voto: 50 });
  expect(pocaEnergia([g(3, 900), g(3, 2000)])).toBe(false);
  expect(pocaEnergia([g(1, 300), g(2, 600)])).toBe(false);
  expect(pocaEnergia([g(3, 900), g(4, 1100)])).toBe(true);
});
