import type { AreaId, HormoneId, HormoneResult } from "./engine";

export type Prova = "forte" | "media" | "debole";
export const PROVA_LABEL: Record<Prova, string> = {
  forte: "Prove solide",
  media: "Prove discrete",
  debole: "Prove deboli",
};

/** Un cibo e il motivo per cui muove l'ormone, in poche parole. */
export type Cibo = { nome: string; perche: string };

export type HormoneInfo = {
  nome: string;
  breve: string; // cos'è
  effetti: { bene: string; male: string }; // cosa vuol dire per il look
  spiega: string;
  /** 1 se conviene alto, -1 se conviene basso, 0 se dipende. */
  verso: 1 | -1 | 0;
  su: { titolo: string; cibi: Cibo[] };
  giu: { titolo: string; cibi: Cibo[] };
  mito?: { falso: string; vero: string };
  prova: Prova;
  nota: string; // limite delle prove
  fonti: { titolo: string; url: string }[];
};

const pm = (id: number) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
/** "Cibo: motivo" diventa { nome, perche }. */
const cibi = (...righe: string[]): Cibo[] =>
  righe.map((r) => {
    const [nome, perche] = r.split(": ");
    return { nome, perche };
  });

export const HORMONES: Record<HormoneId, HormoneInfo> = {
  insulina: {
    nome: "Insulina",
    breve: "Porta gli zuccheri nelle cellule",
    effetti: { bene: "Pelle e fame stabili", male: "Più sebo, fame di ritorno" },
    spiega: "Serve per vivere e per crescere. Il problema sono i picchi ripetuti ogni giorno.",
    verso: -1,
    su: {
      titolo: "La alzano",
      cibi: cibi(
        "Bibite e succhi: zucchero liquido, picco rapido",
        "Riso e pane bianchi: amido che si assorbe in fretta",
        "Dolci e cereali zuccherati: zucchero e farina raffinata",
        "Purè e patatine fritte: amido già sfatto",
        "Latte: più insulina di quanto dicano i suoi zuccheri",
      ),
    },
    giu: {
      titolo: "La tengono bassa",
      cibi: cibi(
        "Lenticchie, ceci, fagioli: fibre e amido lento",
        "Verdure prima del piatto: rallentano il resto",
        "Uova e pesce: quasi zero carboidrati",
        "Noci e mandorle: grassi buoni e fibre",
        "Aceto sull’insalata: smorza il picco del pasto",
      ),
    },
    mito: {
      falso: "I carboidrati la sera fanno ingrassare.",
      vero: "Contano quantità e tipo, molto più dell’orario.",
    },
    prova: "forte",
    nota: "Il legame con l’acne viene da diete di settimane, non da un singolo pasto.",
    fonti: [
      { titolo: "Carico glicemico e acne, 2007", url: pm(17616769) },
      { titolo: "Aceto, glucosio e insulina, meta-analisi 2017", url: pm(28292654) },
    ],
  },
  cortisolo: {
    nome: "Cortisolo",
    breve: "Stress e sveglia",
    effetti: { bene: "Viso più riposato", male: "Viso stanco, recupero lento" },
    spiega: "Il cibo lo sposta poco: contano di più sonno, stress e allenamento. Al mattino è alto per tutti.",
    verso: -1,
    su: {
      titolo: "Lo alzano",
      cibi: cibi(
        "Caffè: di più se non lo bevi spesso",
        "Energy drink: caffeina e zucchero",
        "Liquirizia: ne rallenta lo smaltimento",
        "Piatti molto salati: effetto piccolo",
      ),
    },
    giu: {
      titolo: "Lo abbassano",
      cibi: cibi(
        "Salmone, sgombro, sardine: omega-3",
        "Cioccolato fondente: 25 g al giorno, studi piccoli",
        "Mandorle e semi di zucca: magnesio",
        "Kiwi e agrumi: vitamina C, prove deboli",
      ),
    },
    mito: {
      falso: "La «cortisol face» si vede allo specchio.",
      vero: "Di solito è sale, alcol o poco sonno. Il cortisolo davvero alto è una malattia rara, da esami.",
    },
    prova: "media",
    nota: "Chi beve caffè ogni giorno reagisce meno. Sull’alcol gli studi non concordano.",
    fonti: [
      { titolo: "Caffeina e cortisolo, 2005", url: pm(16204431) },
      { titolo: "Cioccolato fondente e cortisolo, 26 persone", url: pm(31146395) },
      { titolo: "Liquirizia e cortisolo, 2006", url: pm(16462145) },
    ],
  },
  testosterone: {
    nome: "Testosterone",
    breve: "Forza, muscoli e desiderio, in tutti i sessi",
    effetti: { bene: "Sostiene muscoli ed energia", male: "Calo temporaneo, meno spinta" },
    spiega: "Lo rovinano soprattutto poco sonno, molto alcol e troppo poco cibo.",
    verso: 1,
    su: {
      titolo: "Lo sostengono",
      cibi: cibi(
        "Ostriche e carne rossa: zinco",
        "Salmone e sgombro: vitamina D",
        "Uova: vitamina D e grassi",
        "Semi di zucca: zinco e magnesio",
        "Olio d’oliva e noci: senza grassi scende",
      ),
    },
    giu: {
      titolo: "Lo abbassano",
      cibi: cibi(
        "Alcol: in quantità ne frena la produzione",
        "Bibite e dolci: calo di 2 o 3 ore",
        "Cibo ultra-processato: effetto piccolo",
        "Liquirizia: studi che non concordano",
      ),
    },
    mito: {
      falso: "Più zinco, più testosterone.",
      vero: "Solo se ti manca. Oltre il fabbisogno non succede nulla.",
    },
    prova: "media",
    nota: "Nelle donne l’insulina alta può invece alzare gli androgeni, e con loro il sebo.",
    fonti: [
      { titolo: "Glucosio e testosterone, 2013", url: pm(22804876) },
      { titolo: "Zinco e testosterone, 1996", url: pm(8875519) },
      { titolo: "Liquirizia e testosterone, 2003", url: pm(14520600) },
    ],
  },
  estradiolo: {
    nome: "Estradiolo",
    breve: "Il principale estrogeno: pelle e ossa",
    effetti: { bene: "Equilibrio più stabile", male: "Squilibrio, se è un’abitudine" },
    spiega: "Serve a tutti, uomini compresi. Nelle donne lo muove il ciclo, molto più del cibo.",
    verso: -1,
    su: {
      titolo: "Lo alzano",
      cibi: cibi(
        "Alcol: soprattutto nelle donne, studi non concordi",
        "Calorie in eccesso per mesi: il grasso corporeo ne produce",
      ),
    },
    giu: {
      titolo: "Aiutano a smaltirlo",
      cibi: cibi("Legumi: fibre", "Verdure: fibre", "Avena, farro, pane integrale: fibre"),
    },
    mito: {
      falso: "La soia femminilizza gli uomini.",
      vero: "A consumi normali non cambia né testosterone né estrogeni.",
    },
    prova: "debole",
    nota: "Nelle donne moltissime fibre sono state legate a cicli senza ovulazione: più non è sempre meglio.",
    fonti: [
      { titolo: "Soia e ormoni maschili, meta-analisi 2021", url: pm(33383165) },
      { titolo: "Alcol ed estrogeni nelle donne, revisione", url: pm(38878133) },
      { titolo: "Fibre e ormoni riproduttivi, 2009", url: pm(19692496) },
    ],
  },
  gh: {
    nome: "GH",
    breve: "Ormone della crescita: ripara i tessuti nel sonno",
    effetti: { bene: "Recupero notturno migliore", male: "Recupero notturno ridotto" },
    spiega: "Il grosso arriva nelle prime ore di sonno. Alcol e dolci la sera ne tolgono una parte.",
    verso: 1,
    su: {
      titolo: "Lo aiutano",
      cibi: cibi(
        "Pollo, pesce, uova: aminoacidi",
        "Tofu e legumi: aminoacidi vegetali",
        "Yogurt greco la sera: proteine, pochi zuccheri",
      ),
    },
    giu: {
      titolo: "Lo frenano",
      cibi: cibi(
        "Alcol la sera: lo riduce durante il sonno",
        "Dolci e gelato prima di dormire: insulina alta",
        "Cene molto abbondanti: digestione nel sonno",
      ),
    },
    mito: {
      falso: "Alzarlo da adulti allarga la mascella.",
      vero: "A crescita finita non succede. Prenderlo senza prescrizione è pericoloso.",
    },
    prova: "forte",
    nota: "Lo studio più citato sull’alcol misura −70%, ma su 5 persone.",
    fonti: [{ titolo: "Alcol, sonno e GH, 1980", url: pm(7419664) }],
  },
  igf1: {
    nome: "IGF-1",
    breve: "Fa crescere muscoli e pelle",
    effetti: { bene: "Costruisce muscolo", male: "Più sebo, pori ostruiti" },
    spiega: "Aiuta i muscoli. Con latte e molti zuccheri insieme spinge anche il sebo.",
    verso: 0,
    su: {
      titolo: "Lo alzano",
      cibi: cibi(
        "Latte: l’aumento più documentato",
        "Whey, yogurt, formaggi: proteine del latte",
        "Carne, pesce, uova: proteine complete",
        "Dolci e bibite: l’insulina ne libera di più",
      ),
    },
    giu: {
      titolo: "Lo abbassano",
      cibi: cibi("Nessun cibo da solo: scende con poche proteine o digiuni lunghi"),
    },
    prova: "media",
    nota: "Il legame tra latte e acne è costante ma solo osservato. Per yogurt e formaggi è più debole.",
    fonti: [
      { titolo: "Latte e IGF-1, revisione 2009", url: pm(19746296) },
      { titolo: "Latticini e acne, 78.529 persone", url: pm(30096883) },
    ],
  },
  adh: {
    nome: "Vasopressina",
    breve: "Decide quanta acqua trattieni",
    effetti: { bene: "Viso più asciutto", male: "Viso e palpebre gonfi" },
    spiega: "È l’effetto più rapido sul viso: si vede la mattina dopo e rientra in 1 o 2 giorni.",
    verso: -1,
    su: {
      titolo: "La alzano",
      cibi: cibi(
        "Ramen e salsa di soia: spesso oltre 5 g di sale",
        "Salumi: sale concentrato",
        "Pizza: sale in impasto, sugo e mozzarella",
        "Patatine e snack in busta: sale e poca acqua",
        "Alcol: prima la spegne, poi rimbalza",
      ),
    },
    giu: {
      titolo: "La abbassano",
      cibi: cibi(
        "Acqua: la abbassa in fretta",
        "Patate e banane: potassio, smaltisce il sale",
        "Spinaci e verdure: potassio e acqua",
        "Fagioli e lenticchie: potassio",
      ),
    },
    mito: { falso: "Bere meno sgonfia il viso.", vero: "Fa l’opposto: il corpo trattiene di più." },
    prova: "media",
    nota: "Quanto si veda sul viso cambia molto da persona a persona.",
    fonti: [
      { titolo: "Sale e ritenzione d’acqua, 2017", url: pm(28414302) },
      { titolo: "Sale e copeptina nelle donne", url: pm(25405024) },
    ],
  },
  grelina: {
    nome: "Grelina",
    breve: "Il segnale della fame",
    effetti: { bene: "Sazietà lunga", male: "Fame che torna presto" },
    spiega: "Sale prima dei pasti e scende dopo. Quanto resta bassa dipende da cosa hai mangiato.",
    verso: -1,
    su: {
      titolo: "La fanno tornare presto",
      cibi: cibi(
        "Bibite e succhi: calorie che non saziano",
        "Dolci e cereali da colazione: pochi grammi di proteine",
        "Snack in busta: si mangiano in fretta",
        "Pane bianco da solo: poche fibre",
      ),
    },
    giu: {
      titolo: "La tengono bassa",
      cibi: cibi(
        "Pollo, pesce, uova: da 35 g di proteine in su",
        "Yogurt greco: proteine",
        "Legumi: proteine e fibre",
        "Patate lesse: tra i cibi più sazianti",
      ),
    },
    prova: "forte",
    nota: "Chiaro nel singolo pasto, meno sul lungo periodo.",
    fonti: [{ titolo: "Proteine e appetito, meta-analisi 2020", url: pm(32768415) }],
  },
  t3: {
    nome: "T3",
    breve: "Ormone tiroideo: metabolismo e capelli",
    effetti: { bene: "Nutre capelli e pelle", male: "Poco iodio e selenio" },
    spiega: "Un pasto solo non lo cambia: qui conta se dai alla tiroide quello che usa.",
    verso: 1,
    su: {
      titolo: "Lo sostengono",
      cibi: cibi(
        "Merluzzo, cozze, vongole: iodio e selenio",
        "Uova, latte, yogurt: iodio",
        "Noci del Brasile: selenio, ne bastano 1 o 2",
        "Sale iodato: al posto del normale, non in più",
      ),
    },
    giu: {
      titolo: "Lo frenano",
      cibi: cibi(
        "Mangiare troppo poco: scende in poche settimane",
        "Alghe kelp: troppo iodio blocca la tiroide",
      ),
    },
    mito: {
      falso: "Tante noci del Brasile fanno bene alla tiroide.",
      vero: "Troppo selenio fa cadere i capelli.",
    },
    prova: "media",
    nota: "Le diete estreme fanno perdere capelli anche per questo.",
    fonti: [{ titolo: "Eccesso di iodio e tiroide, revisione 2019", url: pm(30891786) }],
  },
  melatonina: {
    nome: "Melatonina",
    breve: "Dà il via al sonno",
    effetti: { bene: "Sonno migliore, meno occhiaie", male: "Sonno peggiore, più occhiaie" },
    spiega: "Alcol e caffeina rovinano il sonno anche se ti addormenti subito.",
    verso: 1,
    su: {
      titolo: "La favoriscono",
      cibi: cibi(
        "Kiwi: due la sera, studi piccoli",
        "Succo di amarene: studi piccoli e discordi",
        "Noci: ne contengono un po’",
        "Mandorle, semi, spinaci: magnesio",
      ),
    },
    giu: {
      titolo: "La frenano",
      cibi: cibi(
        "Caffè ed energy drink: disturbano fino a 6 ore dopo",
        "Tè, cola, cioccolato fondente: caffeina, in dose minore",
        "Alcol la sera: sonno spezzato",
        "Cene pesanti: digestione nel sonno",
      ),
    },
    prova: "forte",
    nota: "Solide su caffeina e alcol, deboli sui cibi che la favoriscono.",
    fonti: [
      { titolo: "Caffeina 0, 3 e 6 ore prima di dormire, 2013", url: pm(24235903) },
      { titolo: "Alcol e melatonina, 1993", url: pm(8370699) },
      { titolo: "Amarene e melatonina, 20 persone", url: pm(22038497) },
    ],
  },
};

export const HORMONE_ORDER: HormoneId[] = [
  "insulina", "adh", "cortisolo", "testosterone", "gh", "igf1", "grelina", "melatonina", "t3", "estradiolo",
];

export type AreaInfo = {
  nome: string;
  obiettivo: string;
  tempi: string;
  testi: { bene: string; neutro: string; male: string };
};

export const AREAS: Record<AreaId, AreaInfo> = {
  viso: {
    nome: "Viso",
    obiettivo: "Viso meno gonfio",
    tempi: "domattina",
    testi: { bene: "Meno gonfio", neutro: "Nessun gonfiore", male: "Più gonfio" },
  },
  mascella: {
    nome: "Mascella",
    obiettivo: "Mascella definita",
    tempi: "settimane",
    testi: { bene: "Linea più pulita", neutro: "Non cambia", male: "Meno definita" },
  },
  pelle: {
    nome: "Pelle",
    obiettivo: "Pelle più pulita",
    tempi: "1-3 mesi",
    testi: { bene: "Meno sebo", neutro: "Non cambia", male: "Più sebo e imperfezioni" },
  },
  sguardo: {
    nome: "Occhi (occhiaie)",
    obiettivo: "Meno occhiaie",
    tempi: "domattina",
    testi: { bene: "Occhiaie meno visibili", neutro: "Le occhiaie non cambiano", male: "Occhiaie più visibili" },
  },
  capelli: {
    nome: "Capelli",
    obiettivo: "Capelli più forti",
    tempi: "2-4 mesi",
    testi: { bene: "Nutriti", neutro: "Nutriti poco", male: "Non li nutre" },
  },
  muscoli: {
    nome: "Muscoli",
    obiettivo: "Più muscoli",
    tempi: "6-12 settimane",
    testi: { bene: "Crescono, se ti alleni", neutro: "Si mantengono", male: "Crescita frenata" },
  },
};

export const AREA_ORDER: AreaId[] = ["viso", "sguardo", "pelle", "mascella", "muscoli", "capelli"];

export const testoArea = (id: AreaId, v: number) =>
  AREAS[id].testi[v >= 12 ? "bene" : v <= -12 ? "male" : "neutro"];

export const testoOrmone = ({ id, valore, livello }: Pick<HormoneResult, "id" | "valore" | "livello">) => {
  if (id === "testosterone" && livello === "su" && valore < 0) return "Androgeni su, più sebo";
  return valore >= 12 ? HORMONES[id].effetti.bene : valore <= -12 ? HORMONES[id].effetti.male : "Si muove poco";
};

/** Riferimenti giornalieri per un adulto. tipo "max": meglio starci sotto. */
export const RIFERIMENTI = [
  { key: "salt", nome: "Sale", unit: "g", rif: 5, tipo: "max" }, // OMS
  { key: "freeSugar", nome: "Zuccheri liberi", unit: "g", rif: 50, tipo: "max" }, // OMS
  { key: "satFat", nome: "Grassi saturi", unit: "g", rif: 22, tipo: "max" }, // 10% delle calorie
  { key: "protein", nome: "Proteine", unit: "g", rif: 75, tipo: "min" },
  { key: "fiber", nome: "Fibre", unit: "g", rif: 25, tipo: "min" }, // EFSA
  { key: "potassium", nome: "Potassio", unit: "mg", rif: 3500, tipo: "min" }, // EFSA e OMS
  { key: "omega3", nome: "Omega-3", unit: "g", rif: 0.25, tipo: "min" }, // EFSA, EPA + DHA
  { key: "zinc", nome: "Zinco", unit: "mg", rif: 10, tipo: "min" },
] as const;
