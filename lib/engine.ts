import { type Momento, type Nutrients, sanitize } from "./nutrients";

export type Sesso = "m" | "f" | "n";
export const FASCE = ["14-17", "18-24", "25-34", "35-49", "50+"] as const;
export type Fascia = (typeof FASCE)[number];
export type HormoneId =
  | "insulina" | "cortisolo" | "testosterone" | "estradiolo" | "gh" | "igf1"
  | "adh" | "grelina" | "t3" | "melatonina";
export type AreaId = "viso" | "mascella" | "pelle" | "sguardo" | "capelli" | "muscoli";

/** Una causa concreta: quanto sposta il giudizio, in punti da -100 a +100. */
export type Causa = { testo: string; peso: number };

export type HormoneResult = {
  id: HormoneId;
  /** Quanto l'effetto è favorevole: -100 (molto negativo) … +100 (molto positivo). */
  valore: number;
  /** Dove si muove l'ormone, indipendentemente dal fatto che sia un bene o un male. */
  livello: "su" | "giu" | "stabile";
  cause: Causa[];
};

export type AreaResult = { id: AreaId; valore: number; cause: Causa[] };

export type Analisi = {
  punteggio: number; // 0-100
  ormoni: HormoneResult[];
  aree: AreaResult[];
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0 → 1 lineare fra a e b. */
const ramp = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
/** 0 → 1 con rendimenti decrescenti: a x = k siamo al 63%. */
const sat = (x: number, k: number) => 1 - Math.exp(-Math.max(0, x) / k);
/** Comprime la somma delle cause in -100…100 senza tagli bruschi. */
const comprimi = (x: number) => Math.round(100 * Math.tanh(x / 100));

const TARDI: Record<Momento, number> = {
  colazione: 0, pranzo: 0.3, merenda: 0.6, cena: 1, notte: 1.2,
};

class Conto {
  cause: Causa[] = [];
  add(testo: string, peso: number) {
    if (Math.abs(peso) >= 1) this.cause.push({ testo, peso: Math.round(peso) });
    return this;
  }
  get valore() {
    return comprimi(this.cause.reduce((s, c) => s + c.peso, 0));
  }
  get ordinate() {
    return [...this.cause].sort((a, b) => Math.abs(b.peso) - Math.abs(a.peso));
  }
}

const g = (x: number) => `${x >= 10 ? Math.round(x) : Math.round(x * 10) / 10} g`.replace(".", ",");
const mg = (x: number) => `${Math.round(x)} mg`;

/** Fibre, proteine e grassi rallentano l'assorbimento e abbassano il picco reale. */
export function caricoGlicemico(n: Nutrients): number {
  const lordo = (n.carbs * n.gi) / 100;
  const freno = Math.min(0.4, n.fiber * 0.018 + n.protein * 0.003 + n.fat * 0.004);
  return lordo * (1 - freno);
}

export function analizza(
  input: Nutrients,
  momento: Momento,
  sesso: Sesso = "n",
  obiettivi: readonly string[] = [],
  eta: Fascia | null = null,
): Analisi {
  const n = sanitize(input);
  // Chi pesa meno risente di più della stessa caffeina: sotto i 18 anni conta il 30% in più.
  const caffeina = n.caffeine * (eta === "14-17" ? 1.3 : 1);
  // Dopo i 50 anni i muscoli rispondono meno: servono più proteine per lo stesso effetto.
  const perMuscoli = n.protein / (eta === "50+" ? 1.3 : 1);
  const cg = caricoGlicemico(n);
  const tardi = TARDI[momento];
  const insaturi = n.fat - n.satFat;
  const mangiato = n.kcal > 0 || n.caffeine > 0 || n.alcohol > 0;

  const picco = ramp(cg, 18, 60);
  const piccoForte = ramp(cg, 28, 70);
  // Zuccheri liberi: quelli aggiunti, più miele e succhi. L'OMS suggerisce di stare sotto i 25 g al giorno: a quella quota siamo
  // già a tre quarti dell'effetto. La frutta intera non c'entra: i suoi zuccheri non sono liberi.
  const dolce = sat(n.freeSugar - 3, 15);

  // Insulina --------------------------------------------------------------------
  const insulina = new Conto();
  // Un dolce con indice glicemico moderato non è un pasto stabile: il premio cala con gli zuccheri.
  if (n.kcal > 40) insulina.add("Glicemia stabile", 34 * (1 - ramp(cg, 8, 25)) * (1 - ramp(n.freeSugar, 3, 15)));
  insulina
    .add("Picco di glucosio", -85 * picco)
    .add(`${g(n.freeSugar)} di zuccheri liberi`, -52 * dolce);
  if (n.carbs > 15) {
    insulina
      .add(`${g(n.fiber)} di fibre`, 24 * sat(n.fiber, 9))
      .add("Proteine", 10 * sat(n.protein, 25));
  }
  const spintaInsulina = sat(cg + 0.25 * n.protein + 0.5 * n.dairyProtein, 40);

  // Cortisolo -------------------------------------------------------------------
  const cortisolo = new Conto()
    .add(`${mg(n.caffeine)} di caffeina`, -(momento === "colazione" ? 16 : 34) * sat(caffeina, 140))
    .add("Glicemia che sale e scende", -30 * piccoForte)
    .add(`${g(n.salt)} di sale`, -22 * ramp(n.salt, 2.5, 7))
    .add(`${g(n.alcohol)} di alcol`, -14 * ramp(n.alcohol, 15, 60))
    .add("Omega-3", 24 * sat(n.omega3, 1))
    .add("Magnesio", 18 * sat(n.magnesium, 130))
    .add("Vitamina C", 7 * sat(n.vitaminC, 90))
    .add("Energia sufficiente", 9 * ramp(n.kcal, 250, 550));

  // Testosterone ----------------------------------------------------------------
  const testosterone = new Conto()
    .add(`${g(n.alcohol)} di alcol`, -52 * ramp(n.alcohol, 15, 60))
    .add(
      sesso === "f"
        ? "Insulina alta: più androgeni"
        : "Picco di glucosio: calo di 2 o 3 ore",
      -42 * piccoForte,
    )
    .add("Molti grassi saturi", -12 * ramp(n.satFat, 18, 45))
    .add("Cibo ultra-processato", -14 * n.upf)
    .add("Zinco", 28 * sat(n.zinc, 5))
    .add("Vitamina D", 16 * sat(n.vitaminD, 9))
    .add("Magnesio", 10 * sat(n.magnesium, 130))
    .add("Grassi insaturi", 16 * ramp(insaturi, 5, 20))
    .add("Energia sufficiente", 10 * ramp(n.kcal, 300, 600));

  // Estradiolo ------------------------------------------------------------------
  const estradiolo = new Conto()
    .add(`${g(n.alcohol)} di alcol`, -42 * ramp(n.alcohol, 10, 50))
    .add("Pasto molto calorico", -20 * ramp(n.kcal, 1100, 2000))
    .add("Cibo ultra-processato", -12 * n.upf)
    .add("Fibre", (sesso === "f" ? 10 : 30) * sat(n.fiber, 10));

  // GH --------------------------------------------------------------------------
  const gh = new Conto()
    .add(`${g(n.alcohol)} di alcol`, -62 * ramp(n.alcohol, 8, 45) * (0.7 + 0.4 * tardi))
    .add("Insulina alta", -45 * ramp(cg, 22, 65) * (0.6 + 0.6 * tardi))
    .add("Pasto pesante prima di dormire", -15 * ramp(n.kcal, 850, 1500) * tardi)
    .add("Proteine", 32 * sat(n.protein, 25));

  // IGF-1 -----------------------------------------------------------------------
  const igf1 = new Conto()
    .add(`${g(n.protein)} di proteine`, 46 * sat(n.protein, 28))
    .add("Zinco", 8 * sat(n.zinc, 5))
    .add("Proteine del latte: più sebo", -40 * sat(n.dairyProtein, 18))
    .add("Insulina alta: più sebo", -26 * ramp(cg, 25, 60));

  // Vasopressina (ADH) ----------------------------------------------------------
  const adh = new Conto()
    .add(`${g(n.salt)} di sale`, -98 * ramp(n.salt, 1.4, 6))
    .add(`${g(n.alcohol)} di alcol`, -40 * ramp(n.alcohol, 10, 45))
    .add("Insulina alta: trattieni sodio", -16 * piccoForte)
    .add(`${mg(n.potassium)} di potassio`, 34 * sat(n.potassium, 1000));
  if (n.kcal > 40) adh.add("Poco sale", 18 * (1 - ramp(n.salt, 0.6, 1.4)));

  // Grelina ---------------------------------------------------------------------
  const grelina = new Conto()
    .add(`${g(n.protein)} di proteine`, 44 * sat(n.protein, 26))
    .add(`${g(n.fiber)} di fibre`, 30 * sat(n.fiber, 9))
    .add("Zuccheri: fame di ritorno", -40 * dolce)
    .add("Cibo ultra-processato", -38 * n.upf)
    .add("Glicemia che scende in fretta", -14 * piccoForte)
    .add("Alcol: più appetito", -12 * ramp(n.alcohol, 8, 30));

  // T3 --------------------------------------------------------------------------
  const t3 = new Conto()
    .add("Iodio", 34 * sat(n.iodine, 60))
    .add("Selenio", 30 * sat(n.selenium, 30))
    .add("Zinco", 8 * sat(n.zinc, 5))
    .add("Energia sufficiente", 14 * ramp(n.kcal, 300, 600))
    .add("Alcol", -15 * ramp(n.alcohol, 15, 50))
    .add("Pasto povero di micronutrienti", -14 * n.upf);

  // Melatonina ------------------------------------------------------------------
  const fCaf = { colazione: 0.08, pranzo: 0.45, merenda: 0.9, cena: 1.2, notte: 1.3 }[momento];
  const melatonina = new Conto()
    .add(`${mg(n.caffeine)} di caffeina a quest’ora`, -72 * sat(caffeina, 90) * fCaf)
    .add("Alcol: sonno spezzato", -48 * ramp(n.alcohol, 8, 40) * (0.4 + 0.6 * tardi))
    .add("Digestione pesante di notte", -28 * ramp(n.kcal, 800, 1500) * tardi)
    .add("Grassi saturi e zuccheri la sera", -16 * ramp(n.satFat + n.freeSugar, 15, 60) * tardi)
    .add("Magnesio", 20 * sat(n.magnesium, 130))
    .add("Fibre", 12 * sat(n.fiber, 10))
    .add("Omega-3", 10 * sat(n.omega3, 1));

  const conti = {
    insulina, cortisolo, testosterone, estradiolo, gh, igf1, adh, grelina, t3, melatonina,
  } satisfies Record<HormoneId, Conto>;
  const v = Object.fromEntries(
    Object.entries(conti).map(([k, c]) => [k, c.valore]),
  ) as Record<HormoneId, number>;

  const dir = (x: number, soglia = 12): HormoneResult["livello"] =>
    x >= soglia ? "su" : x <= -soglia ? "giu" : "stabile";
  const livelli: Record<HormoneId, HormoneResult["livello"]> = {
    insulina: spintaInsulina > 0.45 || v.insulina <= -12 ? "su" : "stabile",
    cortisolo: dir(-v.cortisolo),
    testosterone:
      sesso === "f" && piccoForte > 0.35 ? "su" : dir(v.testosterone),
    estradiolo: dir(-v.estradiolo),
    gh: dir(v.gh),
    igf1: 46 * sat(n.protein, 28) + 40 * sat(n.dairyProtein, 18) > 20 ? "su" : "stabile",
    adh: dir(-v.adh),
    grelina: dir(-v.grelina),
    t3: dir(v.t3),
    melatonina: dir(v.melatonina),
  };

  // Aree del look -----------------------------------------------------------------
  const viso = new Conto()
    .add("Acqua trattenuta (vasopressina)", 0.75 * v.adh)
    .add("Sale", -30 * ramp(n.salt, 2, 7))
    .add("Alcol: gonfiore al risveglio", -26 * ramp(n.alcohol, 10, 45))
    .add("Insulina", 0.2 * v.insulina)
    .add("Cortisolo", 0.15 * v.cortisolo);

  const mascella = new Conto()
    .add("Insulina", 0.4 * v.insulina)
    .add("Fame dopo il pasto (grelina)", 0.35 * v.grelina)
    .add("Acqua trattenuta (vasopressina)", 0.3 * v.adh)
    .add("GH", 0.15 * v.gh);

  const pelle = new Conto()
    .add("Insulina", 0.5 * v.insulina)
    .add("IGF-1", 0.2 * v.igf1)
    .add("Latticini", -16 * sat(n.dairyProtein, 15))
    .add("Zuccheri: collagene più rigido", -24 * dolce)
    .add("Alcol: pelle disidratata", -16 * ramp(n.alcohol, 10, 45))
    .add("Omega-3", 24 * sat(n.omega3, 1))
    .add("Vitamina C", 16 * sat(n.vitaminC, 60))
    .add("Zinco", 12 * sat(n.zinc, 5));

  const sguardo = new Conto()
    .add("Sonno (melatonina)", 0.65 * v.melatonina)
    .add("Liquidi sotto gli occhi", 0.35 * v.adh)
    .add("Cortisolo", 0.3 * v.cortisolo);

  const capelli = new Conto()
    .add("Proteine", 30 * sat(n.protein, 26))
    .add("Zinco", 16 * sat(n.zinc, 5))
    .add("Vitamina D", 9 * sat(n.vitaminD, 9))
    .add("Tiroide (T3)", 0.3 * v.t3)
    .add("Cortisolo", 0.2 * v.cortisolo)
    .add("Pasto povero di micronutrienti", -18 * n.upf)
    .add("Zuccheri", -10 * dolce);

  const muscoli = new Conto()
    .add(`${g(n.protein)} di proteine`, 62 * ramp(perMuscoli, 8, 38))
    .add("Testosterone", 0.3 * v.testosterone)
    .add("GH", 0.15 * v.gh)
    .add("Alcol: meno sintesi proteica", -32 * ramp(n.alcohol, 15, 60));
  if (n.kcal > 250) muscoli.add("Poche proteine", -24 * (1 - ramp(perMuscoli, 8, 20)));

  const aree: Record<AreaId, Conto> = { viso, mascella, pelle, sguardo, capelli, muscoli };
  const pesi: Record<AreaId, number> = {
    viso: 0.2, mascella: 0.2, pelle: 0.2, sguardo: 0.12, capelli: 0.1, muscoli: 0.18,
  };
  let somma = 0;
  let totPesi = 0;
  for (const id of Object.keys(aree) as AreaId[]) {
    const p = pesi[id] + (obiettivi.includes(id) ? 0.15 : 0);
    somma += p * aree[id].valore;
    totPesi += p;
  }
  const media = somma / totPesi;

  return {
    punteggio: mangiato ? Math.round(Math.min(100, Math.max(0, 50 + media * 0.72))) : 50,
    ormoni: (Object.keys(conti) as HormoneId[]).map((id) => ({
      id,
      valore: conti[id].valore,
      livello: livelli[id],
      cause: conti[id].ordinate,
    })),
    aree: (Object.keys(aree) as AreaId[]).map((id) => ({
      id,
      valore: aree[id].valore,
      cause: aree[id].ordinate,
    })),
  };
}

// Giudizi ------------------------------------------------------------------------

export function giudizio(v: number): string {
  if (v >= 45) return "Molto positivo";
  if (v >= 12) return "Positivo";
  if (v > -12) return "Neutro";
  if (v > -45) return "Negativo";
  return "Molto negativo";
}

export function giudizioPunteggio(p: number): string {
  if (p >= 75) return "Ottimo";
  if (p >= 60) return "Buono";
  if (p >= 45) return "Nella media";
  if (p >= 30) return "Scarso";
  return "Pessimo";
}

// Suggerimenti ---------------------------------------------------------------------

export type Suggerimento = {
  id: string;
  titolo: string;
  dettaglio: string;
  delta: number; // punti guadagnati
  area: AreaId; // area che migliora di più
  dopo: Nutrients;
};

/**
 * Prova modifiche realistiche e tiene quelle che alzano davvero il punteggio.
 * Non propone mai di mangiare meno: solo di mangiare diverso.
 */
export function suggerimenti(
  n: Nutrients,
  momento: Momento,
  sesso: Sesso,
  obiettivi: readonly string[],
  eta: Fascia | null = null,
): Suggerimento[] {
  const base = analizza(n, momento, sesso, obiettivi, eta);
  const principale = (momento === "pranzo" || momento === "cena") && n.kcal > 150;
  const prove: { id: string; titolo: string; dettaglio: string; se: boolean; cambia: Partial<Nutrients> }[] = [
    {
      id: "sale",
      titolo: "Dimezza il sale",
      dettaglio: `Da ${g(n.salt)} a ${g(n.salt / 2)}, con spezie o limone`,
      se: n.salt > 1.5,
      cambia: { salt: n.salt / 2 },
    },
    {
      id: "zuccheri",
      titolo: "Togli gli zuccheri aggiunti",
      dettaglio: `${g(n.freeSugar)}: acqua per la bibita, frutta per il dolce`,
      se: n.freeSugar > 8,
      cambia: {
        freeSugar: n.freeSugar * 0.1,
        sugar: n.sugar - n.freeSugar * 0.9,
        carbs: n.carbs - n.freeSugar * 0.9,
      },
    },
    {
      id: "integrale",
      titolo: "Passa all’integrale",
      dettaglio: "Più fibre, picco più basso",
      se: n.carbs - n.sugar > 35 && n.gi > 48 && n.fiber < 12,
      cambia: { gi: Math.max(40, n.gi - 14), fiber: n.fiber + 5, magnesium: n.magnesium + 60 },
    },
    {
      id: "proteine",
      titolo: "Aggiungi proteine",
      dettaglio: principale
        ? "120 g di pollo, pesce o tofu, oppure uova"
        : "Yogurt greco, uova o legumi",
      se: n.protein < 24 && n.kcal > 60,
      cambia: {
        protein: n.protein + 28, kcal: n.kcal + 160, fat: n.fat + 4, satFat: n.satFat + 1,
        zinc: n.zinc + 1.2, selenium: n.selenium + 25, potassium: n.potassium + 350,
      },
    },
    {
      id: "verdure",
      titolo: "Aggiungi verdure",
      dettaglio: "200 g di broccoli, spinaci o peperoni",
      se: principale && (n.fiber < 9 || n.potassium < 900),
      cambia: {
        fiber: n.fiber + 6, potassium: n.potassium + 650, vitaminC: n.vitaminC + 80,
        magnesium: n.magnesium + 55, kcal: n.kcal + 60, carbs: n.carbs + 6, protein: n.protein + 4,
      },
    },
    {
      id: "omega3",
      titolo: "Aggiungi pesce azzurro",
      dettaglio: "Salmone, sgombro o sardine",
      se: principale && n.omega3 < 0.4,
      cambia: {
        omega3: n.omega3 + 1.8, vitaminD: n.vitaminD + 9, iodine: n.iodine + 30,
        selenium: n.selenium + 35, protein: n.protein + 10, fat: n.fat + 6, kcal: n.kcal + 100,
      },
    },
    {
      id: "alcol",
      titolo: "Salta l’alcol",
      dettaglio: "Aiuta GH, sonno e gonfiore",
      se: n.alcohol > 5,
      cambia: { alcohol: 0, kcal: Math.max(0, n.kcal - 7 * n.alcohol) },
    },
    {
      id: "caffeina",
      titolo: "Passa al decaffeinato",
      dettaglio: "La caffeina resta in circolo per ore",
      se: n.caffeine > 40 && TARDI[momento] >= 0.6,
      cambia: { caffeine: 4 },
    },
    {
      id: "latticini",
      titolo: "Prova senza latticini",
      dettaglio: "Se hai l’acne, prova per qualche settimana",
      se: n.dairyProtein > 9,
      cambia: { dairyProtein: 0 },
    },
  ];

  return prove
    .filter((p) => p.se)
    .map(({ id, titolo, dettaglio, cambia }) => {
      const dopo = sanitize({ ...n, ...cambia });
      const nuova = analizza(dopo, momento, sesso, obiettivi, eta);
      let area: AreaId = "viso";
      let max = -Infinity;
      nuova.aree.forEach((a, i) => {
        const d = a.valore - base.aree[i].valore;
        if (d > max) {
          max = d;
          area = a.id;
        }
      });
      return { id, titolo, dettaglio, delta: nuova.punteggio - base.punteggio, area, dopo };
    })
    .filter((s) => s.delta >= 2)
    .sort((a, b) => b.delta - a.delta)
    .slice(0, 4);
}
