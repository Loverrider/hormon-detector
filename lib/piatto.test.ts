import { describe, expect, test } from "vitest";
import { ancoreDi, inMisura, passo } from "./ancore";
import { estremi, votoCibo } from "./cibo";
import { FOODS, PER_ID, PER_NOME } from "./foods";
import { cibiDi, type Gruppo, GRUPPI } from "./gruppi";
import { EMPTY } from "./nutrients";
import { daInviare, livello, nomePasto, rigaDaCibo, risolvi, SALE, schemaRifinitura, schemaVoce, stimaBase, totali, ZUCCHERI } from "./piatto";
import { ANCHE, contiene } from "./sensibilita";
import { momentoDi, slotDaOra } from "./slot";

const riga = (nome: string, grammi?: number) => rigaDaCibo(PER_NOME.get(nome)!, grammi);
const misure = (nome: string) => ancoreDi(riga(nome)).map((a) => `${a.misura} ${a.grammi}`);

describe("ancore", () => {
  test("ogni cibo ha tre porzioni crescenti e quella di mezzo è la normale", () => {
    for (const f of FOODS) {
      const a = ancoreDi(f);
      expect(a, f.nome).toHaveLength(3);
      expect(a[0].grammi, f.nome).toBeLessThan(a[1].grammi);
      expect(a[1].grammi, f.nome).toBeLessThan(a[2].grammi);
      expect(a.every((x) => x.misura && x.grammi > 0), f.nome).toBe(true);
    }
  });
  test("pane a fette, amidi a pugni, vasetti interi", () => {
    expect(misure("Pane bianco")).toEqual(["1 fetta 35", "2 fette o 1 rosetta 70", "4 fette 140"]);
    expect(misure("Riso bianco")).toEqual(["1 pugno 60", "1 piatto 80", "2 pugni 140"]);
    expect(misure("Yogurt greco")).toEqual(["½ vasetto 85", "1 vasetto 170", "2 vasetti 340"]);
  });
  test("una quantità che non è una misura non se ne inventa una", () => {
    expect(inMisura(riga("Pane bianco"), 70)).toBe("2 fette");
    expect(inMisura(riga("Pane bianco"), 60)).toBeNull();
    expect(inMisura(riga("Pizza margherita"), 262.5)).toBe("¾ pizza");
  });
  test("più e meno non portano mai a zero o sotto", () => {
    for (const f of FOODS) expect(passo(f), f.nome).toBeGreaterThan(0);
  });
});

describe("totali", () => {
  const piatto = [riga("Pasta al pomodoro"), riga("Mela")];
  test("senza rifiniture vale la stima dei cibi", () => {
    expect(totali(piatto)).toEqual(stimaBase(piatto));
  });
  test("il livello di sale sostituisce la stima, l'olio si aggiunge", () => {
    expect(totali(piatto, { sale: 3 }).salt).toBe(SALE[3].grammi);
    const con = totali(piatto, { olio: 2 });
    expect(con.fat - stimaBase(piatto).fat).toBeCloseTo(10, 0);
  });
  test("zero bustine toglie gli zuccheri aggiunti ma non quelli della frutta", () => {
    const dolce = [riga("Mela"), riga("Zucchero", 10)];
    const n = totali(dolce, { zuccheri: 0 });
    expect(n.freeSugar).toBeCloseTo(0);
    expect(n.sugar).toBeGreaterThan(10);
    expect(n.kcal).toBeCloseTo(stimaBase(dolce).kcal - 40, 0);
  });
  test("i grammi esatti vincono su tutto", () => {
    expect(totali(piatto, { sale: 3, esatti: { salt: 1.2 } }).salt).toBe(1.2);
    expect(totali([], { esatti: { kcal: 300, protein: 20 } })).toMatchObject({ kcal: 300, protein: 20 });
  });
  test("il livello mostrato è quello più vicino alla stima", () => {
    expect([0, 1.2, 1.3, 3, 9].map((g) => livello(SALE, g))).toEqual([0, 0, 1, 1, 3]);
    expect([0, 5, 20, 80].map((g) => livello(ZUCCHERI, g))).toEqual([0, 1, 2, 3]);
  });
});

describe("quello che arriva dal browser", () => {
  const nessuno = () => undefined;
  test("i valori di un cibo noto si leggono dall'archivio, non dalla richiesta", () => {
    const voce = schemaVoce.safeParse({ id: "mela", grammi: 100, per100: EMPTY });
    expect(voce.success).toBe(false);
    expect(risolvi([daInviare(riga("Mela", 100))], nessuno)[0].per100).toEqual(PER_ID.get("mela")!.per100);
  });
  test("righe sconosciute, quantità assurde e livelli fuori scala non passano", () => {
    expect(risolvi([{ id: "non-esiste", grammi: 10 }], nessuno)).toEqual([]);
    for (const grammi of [0, -1, 3001, Number.NaN, Number.POSITIVE_INFINITY]) expect(schemaVoce.safeParse({ id: "mela", grammi }).success, String(grammi)).toBe(false);
    for (const r of [{ sale: 4 }, { sale: 1.5 }, { esatti: { salt: -1 } }, { esatti: { boh: 1 } }, { altro: 1 }]) expect(schemaRifinitura.safeParse(r).success, JSON.stringify(r)).toBe(false);
  });
  test("una riga dell'AI resta dentro i limiti di 100 grammi veri", () => {
    const [r] = risolvi([{ nome: "Piatto strano", grammi: 100, per100: { ...EMPTY, kcal: 9999, protein: 400 } }], nessuno);
    expect(r.per100.kcal).toBe(900);
    expect(r.per100.protein).toBe(100);
  });
});

test("il nome del pasto si ricava dagli alimenti", () => {
  expect(nomePasto([])).toBe("Valori inseriti a mano");
  expect(nomePasto([riga("Mela")])).toBe("Mela");
  expect(nomePasto([riga("Mela"), riga("Caffè")])).toBe("Mela e caffè");
  expect(nomePasto(["Mela", "Caffè", "Noci", "Miele"].map((n) => riga(n)))).toBe("Mela, caffè, noci e altro");
});

test("la casella segue l'ora, e una cena tardi pesa come notte", () => {
  expect([4, 5, 10, 11, 14, 15, 18, 19, 23].map(slotDaOra)).toEqual(["cena", "colazione", "colazione", "pranzo", "pranzo", "merenda", "merenda", "cena", "cena"]);
  expect([momentoDi("cena", "20:30"), momentoDi("cena", "23:10"), momentoDi("pranzo", "23:10")]).toEqual(["cena", "notte", "pranzo"]);
});

test("ogni cibo sta in un gruppo solo", () => {
  const tutti = (Object.keys(GRUPPI) as Gruppo[]).flatMap((g) => cibiDi(g).map((f) => f.id));
  expect(new Set(tutti).size).toBe(tutti.length);
  expect(tutti).toHaveLength(FOODS.length);
});

test("le sensibilità riconoscono i casi ovvi e non quelli contrari", () => {
  const dentro = (nome: string) => contiene(PER_NOME.get(nome)!, ["latte", "glutine", "uova", "pesce", "guscio", "carne"]);
  expect(dentro("Pizza margherita")).toEqual(expect.arrayContaining(["latte", "glutine"]));
  expect(dentro("Lasagne")).toEqual(["latte", "glutine", "uova", "carne"]);
  expect(dentro("Pasta alla carbonara")).toEqual(["latte", "glutine", "uova", "carne"]);
  // Un piatto composto prende anche quello che contengono i suoi ingredienti.
  expect(dentro("Panino con mortadella")).toEqual(expect.arrayContaining(["glutine", "guscio", "carne"]));
  expect(dentro("Pane senza glutine")).not.toContain("glutine");
  expect(dentro("Mandorle")).toEqual(["guscio"]);
  expect(dentro("Mela")).toEqual([]);
  expect(contiene(PER_NOME.get("Pizza margherita")!, [])).toEqual([]);
});

test("i nomi scritti a mano nelle sensibilità esistono in archivio", () => {
  for (const nome of Object.values(ANCHE).flatMap((x) => [...x])) expect(PER_NOME.has(nome), nome).toBe(true);
});

test("i voti più bassi sono bassi davvero e in ordine", () => {
  const t = { sesso: "n", zone: [], eta: null } as const;
  const bassi = estremi({ ...t, zone: [] }, "bassi", 20);
  expect(bassi[0].voto).toBeLessThan(35);
  expect(bassi.map((x) => x.voto)).toEqual(bassi.map((x) => x.voto).toSorted((a, b) => a - b));
  expect(votoCibo(bassi[0].f, { ...t, zone: [] })).toBe(bassi[0].voto);
});
