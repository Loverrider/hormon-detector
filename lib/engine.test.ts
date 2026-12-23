import { describe, expect, it } from "vitest";
import { type AreaId, type HormoneId, analizza, suggerimenti } from "./engine";
import { FOODS, leggiTesto, somma } from "./foods";
import { EMPTY, type Momento, applyManual } from "./nutrients";

const pasto = (testo: string, momento: Momento = "pranzo") => {
  const r = leggiTesto(testo);
  if (!r) throw new Error(`non riconosciuto: ${testo}`);
  const a = analizza(r.nutrienti, momento);
  return {
    ...r,
    a,
    h: (id: HormoneId) => a.ormoni.find((o) => o.id === id)!,
    area: (id: AreaId) => a.aree.find((o) => o.id === id)!.valore,
  };
};

describe("lettura del testo", () => {
  it("legge pesi prima e dopo, conteggi e cucchiai", () => {
    expect(leggiTesto("200g di pollo, riso 80 g, 2 uova e un cucchiaio di olio")!.voci).toEqual([
      { nome: "Petto di pollo", grammi: 200 },
      { nome: "Riso bianco", grammi: 80 },
      { nome: "Uova", grammi: 110 },
      { nome: "Olio d'oliva", grammi: 10 },
    ]);
  });
  it("preferisce il nome più specifico", () => {
    expect(leggiTesto("Spaghetti alla carbonara")!.voci.map((v) => v.nome)).toEqual(["Pasta alla carbonara"]);
    expect(leggiTesto("latte di soia")!.voci.map((v) => v.nome)).toEqual(["Bevanda vegetale"]);
    expect(leggiTesto("pasta al pomodoro")!.voci).toHaveLength(1);
    expect(leggiTesto("penne al ragù")!.voci).toEqual([{ nome: "Pasta al ragù", grammi: 320 }]);
    // Ora è un piatto dell'archivio, non più pasta asciutta con fagioli a parte.
    expect(leggiTesto("pasta e fagioli")!.voci).toEqual([{ nome: "Pasta e fagioli", grammi: 350 }]);
    expect(leggiTesto("pasta riso")!.voci).toHaveLength(2);
  });
  it("non trova alimenti dentro altre parole", () => {
    expect(leggiTesto("il tempo è bello")).toBeNull();
    // I grammi dei primi si intendono a crudo.
    for (const t of ["carbonara 100 g", "100 g di pasta alla carbonara", "carbonara 100 g di pasta", "carbonara con 100 g di spaghetti"]) {
      expect(leggiTesto(t)!.voci, t).toEqual([{ nome: "Pasta alla carbonara", grammi: 320 }]);
    }
    expect(leggiTesto("carbonara 300 g")!.voci).toEqual([{ nome: "Pasta alla carbonara", grammi: 300 }]);
    expect(leggiTesto("xyz")).toBeNull();
  });
  it("gestisce accenti, litri e chili", () => {
    expect(leggiTesto("0,5 l di latte e un caffè")!.voci).toEqual([
      { nome: "Latte intero", grammi: 500 },
      { nome: "Caffè", grammi: 30 },
    ]);
  });
  it("aggiunge il sale scritto a mano", () => {
    const senza = leggiTesto("patate 200 g")!.nutrienti.salt;
    expect(leggiTesto("patate 200 g, 3 g di sale")!.nutrienti.salt).toBeCloseTo(senza + 3, 5);
  });
});

describe("archivio", () => {
  it("ha calorie coerenti con i macronutrienti", () => {
    for (const { nome, per100: p } of FOODS) {
      const atteso = 4 * p.protein + 4 * p.carbs + 9 * p.fat + 2 * p.fiber + 7 * p.alcohol;
      expect(Math.abs(atteso - p.kcal), `${nome}: ${p.kcal} kcal, attese ${Math.round(atteso)}`)
        .toBeLessThanOrEqual(Math.max(15, p.kcal * 0.16));
    }
  });
  it("non ha alias doppi", () => {
    const visti = new Map<string, string>();
    for (const f of FOODS) for (const a of f.alias) {
      expect(visti.get(a), `"${a}" in ${visti.get(a)} e ${f.nome}`).toBeUndefined();
      visti.set(a, f.nome);
    }
  });
});

describe("motore ormonale", () => {
  it("ordina i pasti come ci si aspetta", () => {
    const top = pasto("salmone 150 g, riso integrale 70 g, broccoli 200 g, olio").a.punteggio;
    const medio = pasto("pasta al pomodoro").a.punteggio;
    const giu = pasto("fast food e una coca cola").a.punteggio;
    expect(top).toBeGreaterThan(75);
    expect(medio).toBeGreaterThan(giu + 8);
    expect(medio).toBeLessThan(top - 15);
    expect(giu).toBeLessThan(35);
  });

  it("è severo con i dolci, ma non con la frutta e senza bocciare una porzione", () => {
    for (const t of ["tiramisù", "gelato", "crostata", "torta"]) expect(pasto(t, "merenda").a.punteggio, t).toBeLessThan(45);
    expect(pasto("2 mele", "merenda").a.punteggio).toBeGreaterThanOrEqual(60);
    for (const f of FOODS.filter((x) => x.categoria === "dolci")) {
      expect(analizza(somma([{ food: f, grammi: f.porzione }]), "merenda").punteggio, f.nome).toBeGreaterThanOrEqual(30);
    }
    // La freccia segue il valore: se l'insulina è contro, vuol dire che sale.
    for (const f of FOODS) {
      const o = analizza(somma([{ food: f, grammi: f.porzione }]), "merenda").ormoni.find((x) => x.id === "insulina")!;
      if (o.valore <= -12) expect(o.livello, f.nome).toBe("su");
    }
    // Un dolce dopo un buon pasto lo abbassa, non lo rovina.
    const cena = pasto("salmone, riso e zucchine", "cena").a.punteggio;
    const conDolce = pasto("salmone, riso, zucchine e tiramisù", "cena").a.punteggio;
    expect(conDolce).toBeLessThan(cena - 5);
    expect(conDolce).toBeGreaterThanOrEqual(60);
  });

  it("più zuccheri liberi non alzano mai il voto", () => {
    const base = leggiTesto("yogurt greco")!.nutrienti;
    let prima = Infinity;
    for (let x = 0; x <= 80; x += 2) {
      const v = analizza({ ...base, freeSugar: x, sugar: base.sugar + x, carbs: base.carbs + x, gi: 60 }, "merenda").punteggio;
      expect(v).toBeLessThanOrEqual(prima);
      prima = v;
    }
  });

  it("più sale vuol dire viso più gonfio, sempre", () => {
    const base = leggiTesto("pollo 150 g e patate")!.nutrienti;
    let prima = Infinity;
    for (let salt = 0; salt <= 12; salt += 0.5) {
      const v = analizza({ ...base, salt }, "cena").aree.find((x) => x.id === "viso")!.valore;
      expect(v).toBeLessThanOrEqual(prima);
      prima = v;
    }
    expect(prima).toBeLessThan(-60);
  });

  it("l'alcol la sera abbatte GH e sonno", () => {
    const sera = pasto("3 cocktail", "notte");
    expect(sera.h("gh").valore).toBeLessThan(-45);
    expect(sera.h("melatonina").valore).toBeLessThan(-30);
  });

  it("la caffeina pesa sul sonno solo da una certa ora", () => {
    expect(pasto("un caffè", "colazione").h("melatonina").valore).toBeGreaterThan(-12);
    expect(pasto("un caffè", "cena").h("melatonina").valore).toBeLessThan(-25);
  });

  it("nelle donne il picco glicemico alza gli androgeni invece di abbassarli", () => {
    const n = leggiTesto("cola 500 ml, caramelle 100 g")!.nutrienti;
    const t = (s: "m" | "f") => analizza(n, "merenda", s).ormoni.find((o) => o.id === "testosterone")!;
    expect(t("m").livello).toBe("giu");
    expect(t("f").livello).toBe("su");
    expect(t("f").valore).toBeLessThan(0);
  });

  it("resta nei limiti e non produce NaN con valori estremi", () => {
    const max = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, 1e9])) as typeof EMPTY;
    for (const n of [EMPTY, max]) {
      const a = analizza(n, "notte", "m", ["pelle"]);
      expect(a.punteggio).toBeGreaterThanOrEqual(0);
      expect(a.punteggio).toBeLessThanOrEqual(100);
      for (const x of [...a.ormoni, ...a.aree]) {
        expect(Number.isFinite(x.valore)).toBe(true);
        expect(Math.abs(x.valore)).toBeLessThanOrEqual(100);
      }
    }
    expect(analizza(EMPTY, "pranzo").punteggio).toBe(50);
  });

  it("i suggerimenti migliorano davvero e non dicono di mangiare meno", () => {
    const n = leggiTesto("hamburger, patatine fritte, coca cola")!.nutrienti;
    const s = suggerimenti(n, "cena", "n", []);
    expect(s.length).toBeGreaterThan(1);
    for (const x of s) {
      expect(analizza(x.dopo, "cena").punteggio - analizza(n, "cena").punteggio).toBe(x.delta);
      expect(x.dopo.kcal).toBeGreaterThanOrEqual(n.kcal);
    }
  });
});

describe("valori inseriti a mano", () => {
  it("vincono sulla stima e aggiornano le calorie", () => {
    const n = leggiTesto("pasta al pomodoro")!.nutrienti;
    const m = applyManual(n, { salt: 5, protein: n.protein + 10 });
    expect(m.salt).toBe(5);
    expect(m.kcal).toBeCloseTo(n.kcal + 40, 5);
  });
  it("funzionano anche senza un pasto riconosciuto", () => {
    const m = applyManual(EMPTY, { sugar: 40, salt: 2 });
    expect(m).toMatchObject({ carbs: 40, sugar: 40, salt: 2, gi: 55 });
    expect(m.kcal).toBeCloseTo(160, 5);
  });
});
