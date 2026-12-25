import { describe, expect, it } from "vitest";
import { analizza } from "./engine";
import { CATEGORIE, daVoci, FOODS, leggiTesto, normalizza, PER_NOME, riconosci, somma, suggerisci } from "./foods";
import { HORMONES } from "./content";

const leggi = (t: string) => leggiTesto(t)?.voci.map((v) => `${v.nome} ${v.grammi}`).join(" · ") ?? null;

describe("archivio dei cibi", () => {
  it("copre tutte le categorie e tutte le regioni", () => {
    expect(FOODS.length).toBeGreaterThan(600);
    expect(new Set(FOODS.map((f) => f.categoria))).toEqual(new Set(Object.keys(CATEGORIE)));
    expect(new Set(FOODS.flatMap((f) => f.regione ?? [])).size).toBeGreaterThanOrEqual(15);
    expect(new Set(FOODS.map((f) => f.nome)).size).toBe(FOODS.length);
  });

  it("ha solo numeri plausibili", () => {
    for (const { nome, porzione, pezzo, per100: p } of FOODS) {
      for (const [k, v] of Object.entries(p)) expect(Number.isFinite(v) && v >= 0, `${nome}: ${k} = ${v}`).toBe(true);
      expect(porzione, nome).toBeGreaterThan(0);
      expect(pezzo, nome).toBeGreaterThan(0);
      const secco = p.protein + p.carbs + p.fat + p.fiber + p.salt + p.alcohol;
      expect(secco, `${nome}: ${secco} g su 100`).toBeLessThanOrEqual(104);
      expect(p.sugar, `${nome}: zuccheri`).toBeLessThanOrEqual(p.carbs + 0.01);
      expect(p.satFat, `${nome}: saturi`).toBeLessThanOrEqual(p.fat + 0.01);
      expect(p.gi, nome).toBeLessThanOrEqual(100);
      expect(p.upf, nome).toBeLessThanOrEqual(1);
    }
  });

  it("ritrova ogni cibo dal suo nome", () => {
    const persi = FOODS.filter((f) => leggiTesto(f.nome)?.voci[0]?.nome !== f.nome).map((f) => `${f.nome} → ${leggi(f.nome)}`);
    expect(persi).toEqual([]);
  });
});

describe("lettura di un pasto", () => {
  it.each([
    // errori di battitura e formati di pasta
    ["spagheti alla carbonnara", "Pasta alla carbonara 300"],
    ["fusilli alla norma", "Pasta alla norma 330"],
    ["strangozzi al tartufo", "Tajarin al tartufo 260"],
    // quantità in mezzo, prima, dopo, a parole
    ["penne 100 g al ragù", "Pasta al ragù 320"],
    ["2 etti di pane, mezzo etto di speck", "Pane bianco 200 · Speck 50"],
    ["riso basmati 100g pollo 200g olio 10g", "Riso basmati 100 · Petto di pollo 200 · Olio d'oliva 10"],
    ["pollo alla griglia 150 g con patate", "Petto di pollo 150 · Patate 200"],
    ["mezzo litro di birra", "Birra 500"],
    ["mezza pizza margherita", "Pizza margherita 175"],
    ["2 uova sode e 3 fette di pane", "Uova 110 · Pane bianco 105"],
    ["sushi 12 pezzi", "Sushi 336"],
    ["uova x2", "Uova 110"],
    ["una carbonara abbondante", "Pasta alla carbonara 420"],
  ])("%s", (testo, atteso) => expect(leggi(testo)).toBe(atteso));

  it.each([
    ["pasta 80 g con tonno 60 g e olio 10 g", "Pasta 80 · Tonno in scatola 60 · Olio d'oliva 10"],
    ["gnocchi con gorgonzola e noci", "Gnocchi 180 · Gorgonzola 30 · Noci 15 · Olio d'oliva 10 · Sale 1"],
    ["risotto con gamberi e zucchine", "Risotto 320 · Gamberi 70 · Zucchine 80"],
    ["pasta con tonno e pomodorini", "Pasta al tonno 300"],
    ["panino con prosciutto crudo, mozzarella e pomodoro", "Panino con prosciutto crudo 160 · Pomodori 40"],
    ["insalata con pollo, avocado e noci", "Insalata 80 · Petto di pollo 90 · Avocado 40 · Noci 15 · Olio d'oliva 8 · Sale 0.5"],
    ["insalata di finocchi e arance", "Finocchi 120 · Arancia 120 · Olio d'oliva 8 · Sale 0.5"],
    ["pizza con funghi e salsiccia", "Pizza prosciutto e funghi 410 · Salsiccia 50"],
    ["2 fette biscottate con marmellata", "Fette biscottate 18 · Marmellata 20"],
    ["frullato di banana e fragole", "Frullato di frutta 300"],
    ["gelato al pistacchio e cioccolato", "Gelato 120"],
    ["polpette di tonno", "Tonno in scatola 80 · Pane bianco 15 · Olio di semi 8"],
    ["caffè con latte", "Caffè 30 · Latte intero 30"],
    ["caffè senza zucchero", "Caffè 30"],
    ["carbonara e insalata", "Pasta alla carbonara 300 · Insalata 80"],
    ["lasagne e una birra", "Lasagne 300 · Birra 330"],
    ["merluzzo fritto", "Merluzzo 170 · Olio di semi 12"],
  ])("compone il piatto: %s", (testo, atteso) => expect(leggi(testo)).toBe(atteso));

  it("dice quali parole non conosce", () => {
    expect(leggiTesto("pasta con xilofono")!.ignoti).toEqual(["xilofono"]);
    expect(leggiTesto("a pranzo ho mangiato pollo alla piastra con un po' di insalata")!.ignoti).toEqual([]);
  });

  it("regge testi ostili senza rallentare", () => {
    const t0 = performance.now();
    for (const t of ["a".repeat(5000), "1 ".repeat(3000), "di ".repeat(3000), "pasta con ".repeat(500), "🍕🍕 <script>", "', 1=1 --"]) {
      const r = leggiTesto(t);
      if (r) for (const v of r.voci) expect(v.grammi).toBeLessThanOrEqual(3000);
    }
    expect(performance.now() - t0).toBeLessThan(1000);
  });

  it("ricalcola solo le voci che conosce", () => {
    const r = daVoci([{ nome: "Banana", grammi: 120 }, { nome: "Inventato", grammi: 500 }, { nome: "Mela", grammi: -5 }]);
    expect(r.voci).toEqual([{ nome: "Banana", grammi: 120 }]);
    expect(r.nutrienti.kcal).toBeCloseTo(107, 0);
  });

  it("suggerisce mentre scrivi", () => {
    expect(suggerisci("carb")[0].nome).toBe("Pasta alla carbonara");
    expect(suggerisci("orecc").map((f) => f.nome)).toContain("Orecchiette alle cime di rapa");
    expect(suggerisci("x")).toEqual([]);
  });
});

describe("varianti casalinghe", () => {
  it.each([
    ["crostata casalinga", "Crostata casalinga 100"],
    ["crostata fatta in casa", "Crostata casalinga 100"],
    ["crostata alla marmellata fatta in casa", "Crostata casalinga 100"],
    ["crostata della nonna", "Crostata casalinga 100"],
    ["una fetta di crostata casalinga", "Crostata casalinga 100"],
    ["crostata casalinga 80 g", "Crostata casalinga 80"],
    ["pizza margherita fatta in casa", "Pizza fatta in casa 330"],
    ["2 biscotti fatti in casa", "Biscotti fatti in casa 30"],
    ["3 biscotti frollini fatti in casa", "Biscotti fatti in casa 45"],
    ["torta di mele della nonna", "Torta di mele casalinga 120"],
    ["hamburger fatto in casa", "Hamburger fatto in casa 240"],
    ["pasta con pesto fatto in casa", "Pasta al pesto fatto in casa 270"],
    ["tè freddo fatto in casa", "Tè freddo fatto in casa 250"],
  ])("riconosce %s", (testo, atteso) => {
    const r = leggiTesto(testo);
    expect(r?.voci.map((v) => `${v.nome} ${v.grammi}`).join(" · ")).toBe(atteso);
    expect(r?.ignoti).toEqual([]);
  });

  it("lascia il cibo base senza parole ignote quando non esiste una variante casalinga", () => {
    for (const [testo, atteso] of [
      ["pollo fatto in casa", "Petto di pollo 150"],
      ["2 uova fatte in casa", "Uova 110"],
      ["salmone fatto in casa", "Salmone 150"],
    ]) {
      const r = leggiTesto(testo);
      expect(r?.voci.map((v) => `${v.nome} ${v.grammi}`).join(" · "), testo).toBe(atteso);
      expect(r?.ignoti, testo).toEqual([]);
    }
  });

  it("riconosci() mappa anche i nomi casalinghi restituiti dall'AI", () => {
    expect(riconosci("Crostata casalinga")?.nome).toBe("Crostata casalinga");
    expect(riconosci("Crostata fatta in casa")?.nome).toBe("Crostata casalinga");
    expect(riconosci("Pizza margherita fatta in casa")?.nome).toBe("Pizza fatta in casa");
    expect(riconosci("Biscotti della nonna")?.nome).toBe("Biscotti fatti in casa");
  });

  it("ogni variante casalinga ha upf 0 e ottiene un voto migliore dell'equivalente industriale nel motore", () => {
    const casalinghi = FOODS.filter((f) => /\b(casaling[oaie]|fatt[oaie] in casa)\b/i.test(f.nome));
    expect(casalinghi.length).toBeGreaterThanOrEqual(45);
    for (const f of casalinghi) {
      expect(f.per100.upf, f.nome).toBe(0);
      expect(f.ingredienti?.length ?? 0, f.nome).toBeGreaterThan(0);
    }
    const voto = (nome: string) => {
      const f = PER_NOME.get(nome)!;
      return analizza(somma([{ food: f, grammi: f.porzione }]), "merenda").punteggio;
    };
    const coppie: [string, string][] = [
      ["Crostata", "Crostata casalinga"],
      ["Merendina", "Crostata casalinga"],
      ["Crostata casalinga", "Crostata casalinga integrale"],
      ["Biscotti", "Biscotti fatti in casa"],
      ["Torta", "Torta allo yogurt casalinga"],
      ["Torta di mele", "Torta di mele casalinga"],
      ["Muffin", "Muffin fatti in casa"],
      ["Pancake", "Pancake fatti in casa"],
      ["Gelato", "Gelato fatto in casa"],
      ["Nutella", "Crema di nocciole fatta in casa"],
      ["Granola", "Granola fatta in casa"],
      ["Yogurt alla frutta", "Yogurt alla frutta fatto in casa"],
      ["Pizza margherita", "Pizza fatta in casa"],
      ["Panino con hamburger", "Hamburger fatto in casa"],
      ["Pollo fritto", "Nuggets di pollo fatti in casa"],
      ["Bastoncini di pesce", "Bastoncini di pesce fatti in casa"],
      ["Burger vegetale", "Burger vegetale fatto in casa"],
      ["Patatine fritte", "Patatine al forno fatte in casa"],
      ["Pesto", "Pesto fatto in casa"],
      ["Maionese", "Maionese fatta in casa"],
      ["Brodo", "Brodo fatto in casa"],
      ["Tè freddo", "Tè freddo fatto in casa"],
    ];
    for (const [industriale, casa] of coppie) {
      expect(voto(casa), `${casa} > ${industriale}`).toBeGreaterThan(voto(industriale));
    }
  });
});

it("ogni cibo citato nelle schede degli ormoni è scritto bene", () => {
  for (const h of Object.values(HORMONES)) {
    for (const c of [...h.su.cibi, ...h.giu.cibi]) expect(normalizza(c.nome).length).toBeGreaterThan(2);
  }
});
