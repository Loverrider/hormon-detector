import type { AreaId, HormoneId } from "./engine";

export type Prova = "forte" | "media" | "debole";
export const PROVA_LABEL: Record<Prova, string> = {
  forte: "Prove solide",
  media: "Prove discrete",
  debole: "Prove limitate",
};

export type HormoneInfo = {
  nome: string;
  breve: string; // cos'è, in poche parole
  effetti: { bene: string; male: string }; // cosa significa per il look
  spiega: string; // scheda completa
  alza: string[];
  abbassa: string[];
  mito?: { falso: string; vero: string };
  prova: Prova;
  nota: string; // limite delle prove
  fonti: { titolo: string; url: string }[];
};

const pm = (id: number) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;

export const HORMONES: Record<HormoneId, HormoneInfo> = {
  insulina: {
    nome: "Insulina",
    breve: "Porta il glucosio nelle cellule e ferma l'uso dei grassi",
    effetti: {
      bene: "Glicemia stabile: meno sebo, meno fame improvvisa, più facile restare definiti.",
      male: "Picchi ripetuti aumentano sebo e infiammazione della pelle e favoriscono il grasso, anche sotto il mento.",
    },
    spiega:
      "Non è un ormone cattivo: senza, i muscoli non crescono. Il problema sono i picchi alti e continui, tipici di zuccheri e farine raffinate mangiati da soli.",
    alza: ["Bibite e dolci", "Pane e riso bianchi da soli", "Succhi di frutta"],
    abbassa: ["Fibre e verdure prima del piatto", "Proteine nello stesso pasto", "Camminare dopo mangiato"],
    mito: {
      falso: "La sera i carboidrati fanno ingrassare di più.",
      vero: "Contano la quantità totale e il tipo, molto più dell'orario.",
    },
    prova: "forte",
    nota: "Il legame con l'acne viene da studi su diete intere di settimane, non da un singolo pasto.",
    fonti: [{ titolo: "Smith 2007, dieta a basso carico glicemico e acne", url: pm(17616769) }],
  },
  cortisolo: {
    nome: "Cortisolo",
    breve: "L'ormone dello stress e della sveglia",
    effetti: {
      bene: "Tenuto a bada: recuperi meglio, viso più riposato, meno acqua trattenuta.",
      male: "Alto a lungo: sonno peggiore, viso stanco e recupero muscolare più lento.",
    },
    spiega:
      "È normale che sia alto al mattino. Il cibo lo sposta poco: sonno, stress e allenamento contano di più. La caffeina è l'effetto alimentare meglio documentato.",
    alza: ["Caffeina, soprattutto se non sei abituato", "Digiuni lunghi", "Pasti molto salati"],
    abbassa: ["Mangiare abbastanza", "Pesce grasso", "Verdure a foglia e frutta secca"],
    mito: {
      falso: "La «cortisol face» si riconosce allo specchio.",
      vero: "Il viso gonfio di solito è sale, alcol o poco sonno. Il cortisolo davvero alto è una malattia rara che si scopre con gli esami.",
    },
    prova: "media",
    nota: "Chi beve caffè ogni giorno ha una risposta più debole, ma non nulla. Sull'alcol gli studi non concordano.",
    fonti: [{ titolo: "Lovallo 2005, caffeina e cortisolo", url: pm(16204431) }],
  },
  testosterone: {
    nome: "Testosterone",
    breve: "Forza, massa muscolare e desiderio, in tutti i sessi",
    effetti: {
      bene: "Micronutrienti e grassi buoni sostengono i livelli normali: aiuta massa muscolare ed energia.",
      male: "Calo temporaneo o squilibrio. Se si ripete spesso: meno spinta in allenamento o più sebo.",
    },
    spiega:
      "Un carico di zuccheri lo abbassa per un paio d'ore, poi torna normale. Quello che lo rovina davvero è altro: dormire poco, bere molto, mangiare troppo poco. Nelle donne, invece, l'insulina alta può aumentare gli androgeni e quindi l'acne.",
    alza: ["Zinco: carne, ostriche, semi di zucca", "Vitamina D: pesce grasso, uova, sole", "Olio d'oliva e frutta secca"],
    abbassa: ["Alcol in quantità", "Diete troppo povere di calorie", "Grandi carichi di zucchero"],
    mito: {
      falso: "Più zinco prendi, più testosterone hai.",
      vero: "Serve solo a chi ne è carente. Oltre il fabbisogno non succede nulla.",
    },
    prova: "media",
    nota: "Il calo dopo il glucosio è misurato, ma dura poche ore. Gli studi sullo zinco sono molto piccoli.",
    fonti: [
      { titolo: "Caronia 2013, glucosio e testosterone", url: pm(22804876) },
      { titolo: "Prasad 1996, zinco e testosterone", url: pm(8875519) },
    ],
  },
  estradiolo: {
    nome: "Estradiolo",
    breve: "Il principale estrogeno: pelle, ossa, distribuzione del grasso",
    effetti: {
      bene: "Buon equilibrio: pelle elastica e grasso distribuito in modo armonico.",
      male: "Alcol ed eccesso calorico cronico spostano l'equilibrio, con più grasso su petto e fianchi negli uomini.",
    },
    spiega:
      "Serve a tutti, uomini compresi: troppo poco rovina ossa e pelle. L'obiettivo è l'equilibrio, non azzerarlo. Nelle donne varia molto con il ciclo, più che con il cibo.",
    alza: ["Alcol", "Grasso corporeo in eccesso"],
    abbassa: ["Fibre (aiutano a eliminarlo)"],
    mito: {
      falso: "La soia femminilizza gli uomini.",
      vero: "Le revisioni degli studi clinici non trovano effetti su testosterone o estrogeni maschili a consumi normali.",
    },
    prova: "debole",
    nota: "Nelle donne moltissime fibre sono state associate a cicli senza ovulazione: più non è sempre meglio.",
    fonti: [
      { titolo: "Gaskins 2009, fibre e ormoni riproduttivi", url: pm(19692496) },
      { titolo: "Reed 2021, soia e ormoni maschili, meta-analisi", url: pm(33383165) },
    ],
  },
  gh: {
    nome: "Ormone della crescita (GH)",
    breve: "Ripara i tessuti, si rilascia soprattutto nel sonno profondo",
    effetti: {
      bene: "Recupero migliore di pelle e muscoli durante la notte.",
      male: "Il picco notturno si riduce: recupero più lento e pelle meno riposata.",
    },
    spiega:
      "Il grosso del rilascio avviene nelle prime ore di sonno. Alcol e pasti molto zuccherini la sera sono i due modi più efficaci per perderlo.",
    alza: ["Sonno profondo", "Allenamento intenso", "Proteine"],
    abbassa: ["Alcol la sera", "Dolci prima di dormire"],
    mito: {
      falso: "Alzare il GH da adulti fa crescere in altezza o allarga la mascella.",
      vero: "A cartilagini chiuse non si cresce più. Prenderlo senza prescrizione è pericoloso.",
    },
    prova: "forte",
    nota: "Il calo del 70% con l'alcol viene da uno studio controllato su sole 5 persone; altri vanno nella stessa direzione.",
    fonti: [{ titolo: "Prinz 1980, alcol, sonno e GH", url: pm(7419664) }],
  },
  igf1: {
    nome: "IGF-1",
    breve: "Il braccio operativo del GH: fa crescere muscoli e pelle",
    effetti: {
      bene: "Dalle proteine: costruisce muscolo.",
      male: "Spinto da latte e insulina insieme: più sebo e pori ostruiti in chi è predisposto.",
    },
    spiega:
      "È a doppio taglio. Le proteine lo alzano e i muscoli ringraziano. Ma latte e whey insieme a tanti zuccheri stimolano anche le ghiandole sebacee.",
    alza: ["Proteine in generale", "Latte e whey", "Insulina alta"],
    abbassa: ["Diete povere di proteine", "Digiuno prolungato"],
    prova: "media",
    nota: "L'associazione tra latte e acne è costante ma osservazionale. Per yogurt e formaggi è più debole.",
    fonti: [{ titolo: "Juhl 2018, latticini e acne, 78.529 persone", url: pm(30096883) }],
  },
  adh: {
    nome: "Vasopressina (ADH)",
    breve: "Decide quanta acqua trattieni",
    effetti: {
      bene: "Liquidi in equilibrio: guance asciutte, contorni netti.",
      male: "Il corpo trattiene acqua: viso, palpebre e dita gonfie, soprattutto al mattino.",
    },
    spiega:
      "Quando mangi salato il corpo conserva acqua per diluire il sodio. È l'effetto sul viso più rapido che esista: si vede il mattino dopo e rientra in 1-2 giorni.",
    alza: ["Sale: salumi, chips, salsa di soia, pizza", "Bere poco", "Rimbalzo dopo l'alcol"],
    abbassa: ["Bere con regolarità", "Potassio: patate, verdure, banane, legumi"],
    mito: {
      falso: "Bere meno acqua sgonfia il viso.",
      vero: "Fa l'opposto: il corpo ne trattiene di più.",
    },
    prova: "media",
    nota: "Che il sale faccia conservare acqua è misurato. Quanto si veda sul viso cambia molto da persona a persona.",
    fonti: [
      { titolo: "Rakova 2017, sale e ritenzione d'acqua", url: pm(28414302) },
      { titolo: "Sale e copeptina (marcatore di ADH) nelle donne", url: pm(25405024) },
    ],
  },
  grelina: {
    nome: "Grelina",
    breve: "Il segnale della fame",
    effetti: {
      bene: "Resti sazio a lungo: è più facile restare definiti senza sforzo.",
      male: "La fame torna presto e spinge verso snack salati o dolci.",
    },
    spiega:
      "Sale prima dei pasti e scende dopo. Proteine e fibre la tengono bassa per ore; zuccheri e cibi ultra-processati molto meno.",
    alza: ["Saltare i pasti", "Dormire poco", "Snack zuccherati"],
    abbassa: ["35 g o più di proteine", "Fibre", "Cibi da masticare"],
    prova: "forte",
    nota: "L'effetto delle proteine è chiaro nel singolo pasto. Sul lungo periodo gli studi non sono conclusivi.",
    fonti: [{ titolo: "Kohanmoo 2020, proteine e ormoni dell'appetito", url: pm(32768415) }],
  },
  t3: {
    nome: "Ormone tiroideo (T3)",
    breve: "Regola il metabolismo e la crescita dei capelli",
    effetti: {
      bene: "Iodio, selenio ed energia bastano: capelli e pelle hanno ciò che serve.",
      male: "Pasto povero di micronutrienti. Se è la norma: capelli fragili, pelle secca, freddo.",
    },
    spiega:
      "La tiroide ha bisogno di iodio e selenio. Mangiare troppo poco per settimane abbassa il T3: è uno dei motivi per cui le diete estreme fanno perdere capelli.",
    alza: ["Pesce, uova, latticini", "Sale iodato, in piccole dosi", "Mangiare abbastanza"],
    abbassa: ["Diete molto ipocaloriche", "Carenza di iodio o selenio"],
    mito: {
      falso: "Tante noci del Brasile fanno bene alla tiroide.",
      vero: "Una o due al giorno bastano. Molte di più portano a un eccesso di selenio, che fa cadere i capelli.",
    },
    prova: "media",
    nota: "Un singolo pasto non cambia il T3. Qui valutiamo solo se dà alla tiroide i nutrienti che usa.",
    fonti: [],
  },
  melatonina: {
    nome: "Melatonina",
    breve: "Dà il via al sonno",
    effetti: {
      bene: "Sonno più profondo: occhiaie meno visibili e sguardo più aperto.",
      male: "Ti addormenti più tardi o dormi peggio: occhi gonfi e pelle spenta.",
    },
    spiega:
      "Alcol e caffeina rovinano il sonno anche quando ti addormenti subito. Con 400 mg di caffeina l'effetto si vede ancora 6 ore dopo.",
    alza: ["Buio e orari regolari", "Cena non troppo tardi", "Magnesio: semi, spinaci, mandorle"],
    abbassa: ["Caffeina dal pomeriggio", "Alcol la sera", "Schermi luminosi di notte"],
    prova: "forte",
    nota: "Solido su caffeina e alcol, più debole su magnesio e fibre.",
    fonti: [
      { titolo: "Drake 2013, caffeina 0, 3 e 6 ore prima di dormire", url: pm(24235903) },
      { titolo: "Alcol e melatonina, studio in doppio cieco", url: pm(8370699) },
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
    nome: "Viso e gonfiore",
    obiettivo: "Viso meno gonfio",
    tempi: "Si vede in 6-24 ore",
    testi: {
      bene: "Pochi liquidi trattenuti: guance asciutte e zigomi più leggibili.",
      neutro: "Nessun gonfiore evidente in arrivo.",
      male: "Aspettati guance e palpebre più gonfie al risveglio. Rientra in 1-2 giorni.",
    },
  },
  mascella: {
    nome: "Mascella e definizione",
    obiettivo: "Lineamenti più definiti",
    tempi: "Si vede in settimane",
    testi: {
      bene: "Sazia senza picchi: ripetuto, aiuta a tenere pulita la linea della mandibola.",
      neutro: "Non aiuta e non ostacola la definizione.",
      male: "Picchi e fame di ritorno: ripetuto, coprono la mandibola con grasso e liquidi.",
    },
  },
  pelle: {
    nome: "Pelle",
    obiettivo: "Pelle più pulita",
    tempi: "Si vede in 4-12 settimane",
    testi: {
      bene: "Poca spinta sul sebo e nutrienti utili al collagene.",
      neutro: "Impatto minimo su sebo e imperfezioni.",
      male: "Più sebo e infiammazione: se sei predisposto all'acne, ripeterlo spesso si nota.",
    },
  },
  sguardo: {
    nome: "Sguardo e occhiaie",
    obiettivo: "Meno occhiaie",
    tempi: "Si vede domattina",
    testi: {
      bene: "Favorisce un sonno profondo: occhi più aperti e riposati.",
      neutro: "Non dovrebbe cambiare il tuo sonno.",
      male: "Sonno peggiore e liquidi sotto gli occhi: occhiaie più marcate.",
    },
  },
  capelli: {
    nome: "Capelli",
    obiettivo: "Capelli più forti",
    tempi: "Si vede in 2-4 mesi",
    testi: {
      bene: "Proteine, zinco e iodio: tutto quello che serve al follicolo.",
      neutro: "Qualcosa c'è, ma non è un pasto che nutre i capelli.",
      male: "Quasi niente di utile al follicolo. La calvizie genetica però non dipende dal cibo.",
    },
  },
  muscoli: {
    nome: "Muscoli",
    obiettivo: "Più massa muscolare",
    tempi: "Si vede in 6-12 settimane",
    testi: {
      bene: "Abbastanza proteine per far crescere i muscoli, se ti alleni.",
      neutro: "Mantiene, ma non spinge la crescita.",
      male: "Troppo poche proteine, o alcol che ne blocca l'uso.",
    },
  },
};

export const AREA_ORDER: AreaId[] = ["viso", "mascella", "pelle", "sguardo", "capelli", "muscoli"];

export const testoArea = (id: AreaId, v: number) =>
  AREAS[id].testi[v >= 12 ? "bene" : v <= -12 ? "male" : "neutro"];

export const testoOrmone = (id: HormoneId, v: number) =>
  v >= 12
    ? HORMONES[id].effetti.bene
    : v <= -12
      ? HORMONES[id].effetti.male
      : "Questo pasto lo sposta poco: nessun effetto visibile.";

/** Riferimenti giornalieri per un adulto. tipo "max": meglio starci sotto. */
export const RIFERIMENTI = [
  { key: "salt", nome: "Sale", unit: "g", rif: 5, tipo: "max", fonte: "limite OMS" },
  { key: "freeSugar", nome: "Zuccheri liberi", unit: "g", rif: 50, tipo: "max", fonte: "limite OMS" },
  { key: "satFat", nome: "Grassi saturi", unit: "g", rif: 22, tipo: "max", fonte: "10% delle calorie" },
  { key: "protein", nome: "Proteine", unit: "g", rif: 75, tipo: "min", fonte: "riferimento adulto" },
  { key: "fiber", nome: "Fibre", unit: "g", rif: 25, tipo: "min", fonte: "EFSA" },
  { key: "potassium", nome: "Potassio", unit: "mg", rif: 3500, tipo: "min", fonte: "EFSA e OMS" },
  { key: "omega3", nome: "Omega-3 (EPA+DHA)", unit: "g", rif: 0.25, tipo: "min", fonte: "EFSA" },
  { key: "zinc", nome: "Zinco", unit: "mg", rif: 10, tipo: "min", fonte: "riferimento adulto" },
] as const;
