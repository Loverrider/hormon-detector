import { type Momento, type Nutrients, sanitize } from "./nutrients";

export type Sesso = "m" | "f" | "n";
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
  caricoGlicemico: number;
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
): Analisi {
  const n = sanitize(input);
  const cg = caricoGlicemico(n);
  const tardi = TARDI[momento];
  const insaturi = n.fat - n.satFat;
  const mangiato = n.kcal > 0 || n.caffeine > 0 || n.alcohol > 0;

  const picco = ramp(cg, 18, 60);
  const piccoForte = ramp(cg, 28, 70);
  const cgTxt = `Carico glicemico ${Math.round(cg)}`;

  // Insulina --------------------------------------------------------------------
  const insulina = new Conto();
  if (n.kcal > 40) insulina.add("Glicemia che resta stabile", 34 * (1 - ramp(cg, 8, 25)));
  insulina
    .add(`${cgTxt}: picco di glucosio`, -85 * picco)
    .add(`${g(n.freeSugar)} di zuccheri liberi`, -28 * ramp(n.freeSugar, 10, 45));
  if (n.carbs > 15) {
    insulina
      .add(`${g(n.fiber)} di fibre rallentano l'assorbimento`, 24 * sat(n.fiber, 9))
      .add("Proteine che smorzano il picco", 10 * sat(n.protein, 25));
  }
  const spintaInsulina = sat(cg + 0.25 * n.protein + 0.5 * n.dairyProtein, 40);

  // Cortisolo -------------------------------------------------------------------
  const cortisolo = new Conto()
    .add(`${mg(n.caffeine)} di caffeina`, -(momento === "colazione" ? 16 : 34) * sat(n.caffeine, 140))
    .add("Saliscendi della glicemia", -30 * piccoForte)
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
        ? "Insulina alta che spinge gli androgeni ovarici"
        : "Picco di zuccheri: calo temporaneo di 2-3 ore",
      -42 * piccoForte,
    )
    .add("Molti grassi saturi in un colpo", -12 * ramp(n.satFat, 18, 45))
    .add("Cibo ultra-processato", -14 * n.upf)
    .add("Zinco", 28 * sat(n.zinc, 5))
    .add("Vitamina D", 16 * sat(n.vitaminD, 9))
    .add("Magnesio", 10 * sat(n.magnesium, 130))
    .add("Grassi insaturi", 16 * ramp(insaturi, 5, 20))
    .add("Energia sufficiente", 10 * ramp(n.kcal, 300, 600));

  // Estradiolo ------------------------------------------------------------------
  const estradiolo = new Conto()
    .add(`${g(n.alcohol)} di alcol`, -42 * ramp(n.alcohol, 10, 50))
    .add("Pasto molto calorico (conta se è un'abitudine)", -20 * ramp(n.kcal, 1100, 2000))
    .add("Cibo ultra-processato", -12 * n.upf)
    .add("Fibre che aiutano a smaltire l'eccesso", (sesso === "f" ? 10 : 30) * sat(n.fiber, 10));

  // GH --------------------------------------------------------------------------
  const gh = new Conto()
    .add(`${g(n.alcohol)} di alcol`, -62 * ramp(n.alcohol, 8, 45) * (0.7 + 0.4 * tardi))
    .add("Insulina alta che blocca il rilascio", -45 * ramp(cg, 22, 65) * (0.6 + 0.6 * tardi))
    .add("Pasto pesante vicino al sonno", -15 * ramp(n.kcal, 850, 1500) * tardi)
    .add("Aminoacidi dalle proteine", 32 * sat(n.protein, 25));

  // IGF-1 -----------------------------------------------------------------------
  const igf1 = new Conto()
    .add(`${g(n.protein)} di proteine per i muscoli`, 46 * sat(n.protein, 28))
    .add("Zinco", 8 * sat(n.zinc, 5))
    .add("Proteine del latte: spinta sulle ghiandole sebacee", -40 * sat(n.dairyProtein, 18))
    .add("Insulina alta che ne amplifica l'effetto sul sebo", -26 * ramp(cg, 25, 60));

  // Vasopressina (ADH) ----------------------------------------------------------
  const adh = new Conto()
    .add(`${g(n.salt)} di sale`, -98 * ramp(n.salt, 1.4, 6))
    .add(`${g(n.alcohol)} di alcol: prima disidrata, poi rimbalza`, -40 * ramp(n.alcohol, 10, 45))
    .add("Insulina alta: i reni trattengono sodio", -16 * piccoForte)
    .add(`${mg(n.potassium)} di potassio che bilanciano`, 34 * sat(n.potassium, 1000));
  if (n.kcal > 40) adh.add("Poco sale", 18 * (1 - ramp(n.salt, 0.6, 1.4)));

  // Grelina ---------------------------------------------------------------------
  const grelina = new Conto()
    .add(`${g(n.protein)} di proteine saziano`, 44 * sat(n.protein, 26))
    .add(`${g(n.fiber)} di fibre`, 30 * sat(n.fiber, 9))
    .add("Zuccheri liberi: fame di ritorno", -30 * ramp(n.freeSugar, 15, 50))
    .add("Cibo ultra-processato, facile da mangiare in eccesso", -38 * n.upf)
    .add("Glicemia che scende in fretta", -14 * piccoForte)
    .add("Alcol che apre l'appetito", -12 * ramp(n.alcohol, 8, 30));

  // T3 --------------------------------------------------------------------------
  const t3 = new Conto()
    .add("Iodio", 34 * sat(n.iodine, 60))
    .add("Selenio, serve a convertire T4 in T3", 30 * sat(n.selenium, 30))
    .add("Zinco", 8 * sat(n.zinc, 5))
    .add("Energia sufficiente", 14 * ramp(n.kcal, 300, 600))
    .add("Alcol", -15 * ramp(n.alcohol, 15, 50))
    .add("Pasto povero di micronutrienti", -14 * n.upf);

  // Melatonina ------------------------------------------------------------------
  const fCaf = { colazione: 0.08, pranzo: 0.45, merenda: 0.9, cena: 1.2, notte: 1.3 }[momento];
  const melatonina = new Conto()
    .add(`${mg(n.caffeine)} di caffeina a quest'ora`, -72 * sat(n.caffeine, 90) * fCaf)
    .add("Alcol che frammenta il sonno", -48 * ramp(n.alcohol, 8, 40) * (0.4 + 0.6 * tardi))
    .add("Digestione pesante di notte", -28 * ramp(n.kcal, 800, 1500) * tardi)
    .add("Grassi saturi e zuccheri la sera", -16 * ramp(n.satFat + n.freeSugar, 15, 60) * tardi)
    .add("Magnesio", 20 * sat(n.magnesium, 130))
    .add("Fibre, legate a un sonno più profondo", 12 * sat(n.fiber, 10))
    .add("Omega-3", 10 * sat(n.omega3, 1));

  const conti = {
    insulina, cortisolo, testosterone, estradiolo, gh, igf1, adh, grelina, t3, melatonina,
  } satisfies Record<HormoneId, Conto>;
  const v = Object.fromEntries(
    Object.entries(conti).map(([k, c]) => [k, c.valore]),
  ) as Record<HormoneId, number>;

  const dir = (x: number, soglia = 12): HormoneResult["livello"] =>
    x > soglia ? "su" : x < -soglia ? "giu" : "stabile";
  const livelli: Record<HormoneId, HormoneResult["livello"]> = {
    insulina: spintaInsulina > 0.45 ? "su" : "stabile",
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
    .add("Ritenzione idrica (vasopressina)", 0.75 * v.adh)
    .add("Sale che richiama acqua sotto la pelle", -30 * ramp(n.salt, 2, 7))
    .add("Alcol: gonfiore al risveglio", -26 * ramp(n.alcohol, 10, 45))
    .add("Insulina", 0.2 * v.insulina)
    .add("Cortisolo", 0.15 * v.cortisolo);

  const mascella = new Conto()
    .add("Insulina e accumulo di grasso", 0.4 * v.insulina)
    .add("Fame nelle ore dopo (grelina)", 0.35 * v.grelina)
    .add("Liquidi che coprono i contorni", 0.3 * v.adh)
    .add("GH", 0.15 * v.gh);

  const pelle = new Conto()
    .add("Insulina e produzione di sebo", 0.5 * v.insulina)
    .add("IGF-1", 0.2 * v.igf1)
    .add("Latticini, associati all'acne", -16 * sat(n.dairyProtein, 15))
    .add("Zuccheri che irrigidiscono il collagene", -14 * ramp(n.freeSugar, 15, 60))
    .add("Alcol: pelle disidratata", -16 * ramp(n.alcohol, 10, 45))
    .add("Omega-3 antinfiammatori", 24 * sat(n.omega3, 1))
    .add("Vitamina C per il collagene", 16 * sat(n.vitaminC, 60))
    .add("Zinco", 12 * sat(n.zinc, 5));

  const sguardo = new Conto()
    .add("Qualità del sonno (melatonina)", 0.65 * v.melatonina)
    .add("Liquidi sotto gli occhi", 0.35 * v.adh)
    .add("Cortisolo", 0.3 * v.cortisolo);

  const capelli = new Conto()
    .add("Proteine, la materia prima della cheratina", 30 * sat(n.protein, 26))
    .add("Zinco", 16 * sat(n.zinc, 5))
    .add("Vitamina D", 9 * sat(n.vitaminD, 9))
    .add("Tiroide (T3)", 0.3 * v.t3)
    .add("Cortisolo", 0.2 * v.cortisolo)
    .add("Pasto povero di micronutrienti", -18 * n.upf)
    .add("Zuccheri", -8 * ramp(n.freeSugar, 15, 60));

  const muscoli = new Conto()
    .add(`${g(n.protein)} di proteine`, 62 * ramp(n.protein, 8, 38))
    .add("Testosterone", 0.3 * v.testosterone)
    .add("GH", 0.15 * v.gh)
    .add("Alcol: frena la sintesi proteica", -32 * ramp(n.alcohol, 15, 60));
  if (n.kcal > 250) muscoli.add("Poche proteine per il pasto", -24 * (1 - ramp(n.protein, 8, 20)));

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
    caricoGlicemico: Math.round(cg),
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
  if (p >= 75) return "Ottimo per il tuo look";
  if (p >= 60) return "Buono";
  if (p >= 45) return "Nella media";
  if (p >= 30) return "Ti rema contro";
  return "Pessimo per il tuo look";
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
): Suggerimento[] {
  const base = analizza(n, momento, sesso, obiettivi);
  const principale = (momento === "pranzo" || momento === "cena") && n.kcal > 150;
  const prove: { id: string; titolo: string; dettaglio: string; se: boolean; cambia: Partial<Nutrients> }[] = [
    {
      id: "sale",
      titolo: "Dimezza il sale",
      dettaglio: `Da ${g(n.salt)} a ${g(n.salt / 2)}: usa spezie, limone o erbe.`,
      se: n.salt > 1.5,
      cambia: { salt: n.salt / 2 },
    },
    {
      id: "zuccheri",
      titolo: "Togli gli zuccheri aggiunti",
      dettaglio: `Sono ${g(n.freeSugar)}: acqua al posto della bibita, frutta al posto del dolce.`,
      se: n.freeSugar > 8,
      cambia: {
        freeSugar: n.freeSugar * 0.1,
        sugar: n.sugar - n.freeSugar * 0.9,
        carbs: n.carbs - n.freeSugar * 0.9,
      },
    },
    {
      id: "integrale",
      titolo: "Scegli la versione integrale",
      dettaglio: "Pane, pasta o riso integrali: più fibre e un picco glicemico più basso.",
      se: n.carbs - n.sugar > 35 && n.gi > 48 && n.fiber < 12,
      cambia: { gi: Math.max(40, n.gi - 14), fiber: n.fiber + 5, magnesium: n.magnesium + 60 },
    },
    {
      id: "proteine",
      titolo: "Aggiungi proteine",
      dettaglio: principale
        ? "Circa 120 g di pollo, pesce, uova o tofu: +28 g di proteine."
        : "Yogurt greco, uova o legumi: circa +28 g di proteine e sazietà che dura.",
      se: n.protein < 24 && n.kcal > 60,
      cambia: {
        protein: n.protein + 28, kcal: n.kcal + 160, fat: n.fat + 4, satFat: n.satFat + 1,
        zinc: n.zinc + 1.2, selenium: n.selenium + 25, potassium: n.potassium + 350,
      },
    },
    {
      id: "verdure",
      titolo: "Aggiungi una porzione di verdure",
      dettaglio: "200 g di broccoli, spinaci o peperoni: fibre, potassio e vitamina C.",
      se: principale && (n.fiber < 9 || n.potassium < 900),
      cambia: {
        fiber: n.fiber + 6, potassium: n.potassium + 650, vitaminC: n.vitaminC + 80,
        magnesium: n.magnesium + 55, kcal: n.kcal + 60, carbs: n.carbs + 6, protein: n.protein + 4,
      },
    },
    {
      id: "omega3",
      titolo: "Metti del pesce azzurro",
      dettaglio: "Salmone, sgombro o sardine: omega-3, vitamina D, iodio e selenio.",
      se: principale && n.omega3 < 0.4,
      cambia: {
        omega3: n.omega3 + 1.8, vitaminD: n.vitaminD + 9, iodine: n.iodine + 30,
        selenium: n.selenium + 35, protein: n.protein + 10, fat: n.fat + 6, kcal: n.kcal + 100,
      },
    },
    {
      id: "alcol",
      titolo: "Salta l'alcol",
      dettaglio: "È la modifica con più effetto su GH, sonno e gonfiore del mattino.",
      se: n.alcohol > 5,
      cambia: { alcohol: 0, kcal: Math.max(0, n.kcal - 7 * n.alcohol) },
    },
    {
      id: "caffeina",
      titolo: "Passa al decaffeinato",
      dettaglio: "A quest'ora la caffeina è ancora in circolo quando vai a dormire.",
      se: n.caffeine > 40 && TARDI[momento] >= 0.6,
      cambia: { caffeine: 4 },
    },
    {
      id: "latticini",
      titolo: "Prova senza latticini",
      dettaglio: "Se hai la pelle a tendenza acneica vale un test di qualche settimana.",
      se: n.dairyProtein > 9,
      cambia: { dairyProtein: 0 },
    },
  ];

  return prove
    .filter((p) => p.se)
    .map(({ id, titolo, dettaglio, cambia }) => {
      const dopo = sanitize({ ...n, ...cambia });
      const nuova = analizza(dopo, momento, sesso, obiettivi);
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

// Cosa succede nelle prossime ore ------------------------------------------------------

export type Fase = { quando: string; titolo: string; testo: string; valore: number };

export function linea(n: Nutrients, a: Analisi, momento: Momento): Fase[] {
  const h = Object.fromEntries(a.ormoni.map((o) => [o.id, o.valore])) as Record<HormoneId, number>;
  const ar = Object.fromEntries(a.aree.map((o) => [o.id, o.valore])) as Record<AreaId, number>;
  const cg = a.caricoGlicemico;
  const fasi: Fase[] = [];

  fasi.push({
    quando: "0-60 min",
    titolo: cg > 35 ? "La glicemia schizza" : cg > 15 ? "La glicemia sale piano" : "La glicemia quasi non si muove",
    testo:
      cg > 35
        ? "Arriva molto glucosio insieme: il pancreas risponde con tanta insulina."
        : cg > 15
          ? "L'insulina fa il suo lavoro senza un picco netto."
          : "Poca insulina in circolo: il corpo resta libero di usare i grassi.",
    valore: h.insulina,
  });

  fasi.push({
    quando: "1-3 ore",
    titolo: h.grelina < -12 ? "Torna la fame" : h.grelina > 20 ? "Sei sazio" : "Energia nella norma",
    testo:
      h.grelina < -12
        ? "Poche proteine e fibre rispetto agli zuccheri: la grelina risale presto."
        : h.grelina > 20
          ? "Proteine e fibre tengono bassa la grelina: meno voglia di spuntini."
          : "Nessun crollo evidente, ma la sazietà non dura a lungo.",
    valore: h.grelina,
  });

  fasi.push({
    quando: "6-12 ore",
    titolo: ar.viso < -12 ? "Il viso trattiene acqua" : ar.viso > 12 ? "Il viso resta asciutto" : "Gonfiore minimo",
    testo:
      ar.viso < -12
        ? n.alcohol > 10
          ? "Tra sale e alcol, domattina guance e palpebre saranno più gonfie."
          : "Il sale richiama liquidi: lo noti soprattutto al risveglio, su guance e palpebre."
        : ar.viso > 12
          ? "Poco sale e abbastanza potassio: i contorni restano definiti."
          : "La quantità di sale è gestibile, bevendo normalmente si smaltisce.",
    valore: ar.viso,
  });

  if (TARDI[momento] >= 0.6 || n.caffeine > 60 || n.alcohol > 8) {
    fasi.push({
      quando: "Stanotte",
      titolo: h.melatonina < -12 ? "Sonno disturbato" : h.melatonina > 12 ? "Sonno favorito" : "Sonno poco influenzato",
      testo:
        h.melatonina < -12
          ? "Meno sonno profondo vuol dire meno GH e occhiaie più marcate."
          : h.melatonina > 12
            ? "Magnesio e pasto leggero aiutano il sonno profondo, dove si rilascia il GH."
            : "Questo pasto non dovrebbe cambiare molto la tua notte.",
      valore: h.melatonina,
    });
  }

  fasi.push({
    quando: "24-48 ore",
    titolo: n.protein >= 25 ? "I muscoli costruiscono" : "Poco materiale per i muscoli",
    testo:
      n.protein >= 25
        ? "La sintesi proteica resta più alta fino al giorno dopo, soprattutto se ti alleni. I liquidi in eccesso rientrano."
        : "I liquidi in eccesso rientrano, ma con queste proteine la crescita muscolare parte appena.",
    valore: ar.muscoli,
  });

  const abitudine = Math.round((ar.pelle + ar.mascella) / 2);
  fasi.push({
    quando: "Se è un'abitudine",
    titolo:
      abitudine < -12 ? "Pelle e mascella ne risentono" : abitudine > 12 ? "Pelle e mascella ringraziano" : "Impatto contenuto",
    testo:
      abitudine < -12
        ? "In 4-12 settimane: più sebo e imperfezioni, più grasso sotto il mento. Una volta ogni tanto non cambia nulla."
        : abitudine > 12
          ? "In 4-12 settimane: pelle più pulita e lineamenti più netti. È la costanza a fare la differenza."
          : "Né un problema né un vantaggio: contano gli altri pasti della settimana.",
    valore: abitudine,
  });

  return fasi;
}
