import { type Nutrients, sanitize } from "../nutrients";
import { type Categoria, FOODS, type Food, normalizza, PER_NOME, sommaGrezza } from "./archivio";

export type Voce = { nome: string; grammi: number };
export type Lettura = {
  voci: Voce[];
  nutrienti: Nutrients;
  /** Parole che potrebbero essere cibo e che l'archivio non conosce. */
  ignoti: string[];
};

export const somma = (voci: { food: Pick<Food, "per100">; grammi: number }[]): Nutrients => sanitize(sommaGrezza(voci));

// Parole -------------------------------------------------------------------------------

const insieme = (s: string) => new Set(s.split(" "));
/** "d'avena" e "di avena", "al pomodoro" e "alla pomodoro": stessa parola per chi legge. */
const LEGA = new Map(
  Object.entries({
    di: "di d' del dello della dei degli delle dell'",
    al: "a ad al allo alla ai agli alle all'",
    con: "con col coi",
    e: "e ed",
    in: "in nel nella nell'",
  }).flatMap(([k, v]) => v.split(" ").map((p) => [p, k] as const)),
);
const LEGAMI = insieme("di al con e in");
const ARTICOLI = insieme("il lo la i gli le l' un'");
/** Parole che accompagnano il cibo senza cambiarlo. */
const NEUTRE = insieme(
  "per su sul sulla piu poi anche circa tipo stile casa casalingo casalinga casalinghi casalinghe casereccio casereccia caserecci caserecce fatto fatta fatti fatte mangiato bevuto ho mangiata preso " +
    "griglia forno piastra padella vapore ferri brace spiedo microonde friggitrice aria cartoccio pentola cotto cotta cotti cotte " +
    "crudo cruda crudi crude lesso lessa lessi lesse bollito bollita bolliti bollite arrosto grigliato grigliata grigliati grigliate " +
    "saltato saltata saltati saltate ripassato ripassata ripassati ripassate condito condita conditi condite scondito scondita tostato tostata tostati tostate " +
    "fresco fresca freschi fresche surgelato surgelata surgelati surgelate caldo calda caldi calde freddo fredda freddi fredde " +
    "bio biologico biologica naturale naturali classico classica semplice semplici normale normali vero vera buono buona buoni buone " +
    "bianco bianca bianchi bianche rosso rossa rossi rosse verde verdi giallo gialla gialli gialle nero nera neri nere " +
    "magro magra magri magre intero intera interi intere piccante dolce misto mista misti miste vari varie vario varia " +
    "pranzo cena colazione merenda spuntino snack aperitivo pasto stamattina oggi ieri sera mattina dopo prima insieme " +
    "peso crudo secco secca sgocciolato sgocciolata tagliato tagliata pezzettini cubetti fettine sottile sottili " +
    "senza molto molta tanto tanta poco poca po qualche mezzo porzione porzioni piatto piatti ciotola resto altro altra " +
    "mio mia una uno un che non mi si ne ci ma o oppure con sopra sotto dentro contorno condimento ripieno ripiena ripieni ripiene " +
    "mamma nonna bar ristorante mensa delivery pezzo pezzi fetta fette",
);
const NUMERI: Record<string, number> = {
  un: 1, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10,
  mezzo: 0.5, mezza: 0.5, doppio: 2, doppia: 2, qualche: 3,
};
/** Grammi o millilitri per unità. */
const UNITA: Record<string, number> = {
  g: 1, gr: 1, grammi: 1, grammo: 1, ml: 1, cl: 10, kg: 1000, chilo: 1000, l: 1000, litro: 1000, litri: 1000,
  hg: 100, etto: 100, etti: 100,
};
const MISURE: Record<string, number | "porzione" | "pezzo" | "fetta"> = {
  cucchiaino: 5, cucchiaini: 5, cucchiaio: 15, cucchiai: 15, pizzico: 0.4, manciata: 25, manciate: 25,
  spicchio: 4, spicchi: 4, bustina: 5, bustine: 5, quadratino: 5, quadratini: 5, quadretti: 5, quadretto: 5,
  pallina: 50, palline: 50, tazza: 240, tazze: 240, bicchiere: "porzione", bicchieri: "porzione", calice: "porzione",
  calici: "porzione", lattina: 330, lattine: 330, bottiglietta: 500, bottigliette: 500, vasetto: "porzione",
  vasetti: "porzione", scatoletta: "porzione", scatolette: "porzione", porzione: "porzione", porzioni: "porzione",
  piatto: "porzione", piatti: "porzione", ciotola: "porzione", ciotole: "porzione", pezzo: "pezzo", pezzi: "pezzo",
  fetta: "fetta", fette: "fetta",
};
const TAGLIA: Record<string, number> = {
  abbondante: 1.4, abbondanti: 1.4, grande: 1.3, grandi: 1.3, maxi: 1.5, gigante: 1.6, enorme: 1.6,
  piccolo: 0.7, piccola: 0.7, piccoli: 0.7, piccole: 0.7, mini: 0.5, tanto: 1.4, tanta: 1.4, molto: 1.4, molta: 1.4,
  poco: 0.6, poca: 0.6, po: 0.5,
};

type Tok = { t: string; tipo: "parola" | "numero" | "stacco" };

function spezza(testo: string): Tok[] {
  const t = normalizza(testo.replace(/[\n\r;•|]+/g, " , "))
    .replace(/½|\b1\/2\b/g, " 0.5 ")
    .replace(/¼|\b1\/4\b/g, " 0.25 ")
    .replace(/¾|\b3\/4\b/g, " 0.75 ")
    .replace(/[+&]/g, " e ");
  const out: Tok[] = [];
  for (const [s] of t.matchAll(/\d+(?:[.,]\d+)?%?|[a-z]+'?|[^\sa-z0-9]/g)) {
    if (/^\d/.test(s)) out.push({ t: s.replace(",", "."), tipo: "numero" });
    else if (/^[a-z]/.test(s)) {
      if (!ARTICOLI.has(s)) out.push({ t: LEGA.get(s) ?? s.replace(/'$/, ""), tipo: "parola" });
      else if (s === "un'") out.push({ t: "una", tipo: "parola" });
    } else if (",./:".includes(s)) out.push({ t: s, tipo: s === ":" ? "parola" : "stacco" });
  }
  return out;
}

// Indice dei nomi -----------------------------------------------------------------------

const ESATTI = new Map<string, Food>();
/** Varianti senza preposizioni: "pasta tonno" e "pasta con tonno" valgono "pasta al tonno". */
const LARGHI = new Map<string, Food>();
const VOCABOLI = new Set<string>();
let PIU_LUNGO = 1;

for (const food of FOODS) {
  for (const alias of food.alias) {
    const p = spezza(alias).filter((x) => x.tipo !== "stacco").map((x) => x.t);
    const k = p.join(" ");
    if (!ESATTI.has(k)) ESATTI.set(k, food);
    const nudo = p.filter((x) => !LEGAMI.has(x));
    // "pasta riso" sono due cibi, non la pasta di riso.
    const larga = nudo.length > 1 && !(food.categoria === "cereali" && p.includes("di"));
    for (const v of [p.map((x) => (x === "al" ? "con" : x)), larga ? nudo : p]) {
      const kv = v.join(" ");
      if (!LARGHI.has(kv)) LARGHI.set(kv, food);
    }
    for (const x of p) VOCABOLI.add(x);
    PIU_LUNGO = Math.max(PIU_LUNGO, p.length);
  }
}
/** Ogni formato vale "pasta": così "fusilli alla norma" trova la pasta alla norma. */
const FORMATI = new Set(
  ["Pasta", "Pasta all'uovo"].flatMap((n) => PER_NOME.get(n)!.alias).filter((a) => /^[a-z]+$/.test(a) && a !== "pasta"),
);

const cerca = (parole: string[]): Food | undefined => {
  const prova = (p: string[]) => ESATTI.get(p.join(" ")) ?? LARGHI.get(p.map((x) => (x === "al" ? "con" : x)).join(" "));
  return prova(parole) ?? (parole.length > 1 && FORMATI.has(parole[0]) ? prova(["pasta", ...parole.slice(1)]) : undefined);
};

// Errori di battitura e plurali ------------------------------------------------------------

const RADICI = new Map<string, string | null>();
for (const v of VOCABOLI) {
  if (v.length < 5) continue;
  const r = v.replace(/[aeiou]+$/, "");
  RADICI.set(r, RADICI.has(r) ? null : v);
}
const NON_CIBO = insieme("pasto pasti testa tempo tempi bello bella mangio mangiare bevo bere fame grazie molto stato stata");

/** Una sola lettera sbagliata, mancante, di troppo o scambiata. */
function vicina(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y ||
    (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

function correggi(p: string): string {
  if (p.length < 5 || VOCABOLI.has(p) || NEUTRE.has(p) || NON_CIBO.has(p) || p in MISURE || p in UNITA || p in TAGLIA || p in NUMERI) return p;
  const r = p.replace(/[aeiou]+$/, "");
  const stessa = r.length >= 4 ? RADICI.get(r) : undefined;
  if (stessa) return stessa;
  if (p.length < 6) return p;
  let trovata = "";
  for (const v of VOCABOLI) {
    if (v.length < 5 || v[0] !== p[0] || !vicina(p, v)) continue;
    // Due candidate diverse solo nella vocale finale (fungo, funghi) sono la stessa parola.
    if (trovata && trovata.replace(/[aeiou]+$/, "") !== v.replace(/[aeiou]+$/, "")) return p;
    trovata = v;
  }
  return trovata || p;
}

// Dosi -------------------------------------------------------------------------------------

type Dosi = Partial<Record<Categoria, number>>;
/** Grammi di un ingrediente quando sta dentro a un piatto e nessuno ha scritto la quantità. */
const NEL_PRIMO: Dosi = {
  carne: 60, salumi: 30, pesce: 70, uova: 50, latticini: 40, formaggi: 30, verdura: 80, legumi: 60, tuberi: 80,
  secca: 15, grassi: 10, salse: 30,
};
const NEL_PANE: Dosi = {
  carne: 90, salumi: 50, pesce: 60, uova: 55, latticini: 40, formaggi: 40, verdura: 40, legumi: 60, tuberi: 60,
  secca: 15, grassi: 8, salse: 15, frutta: 60, dolci: 25,
};
const NELLA_TAZZA: Dosi = { frutta: 80, secca: 15, cereali: 30, dolci: 20, latticini: 30 };

const PRIMI = /^(Pasta|Riso|Farro|Orzo|Grano|Miglio|Quinoa|Couscous|Bulgur|Gnocchi|Polenta|Tortellini|Ravioli|Spätzle|Risotto)/;
const PANI = /^(Pane |Pancarré|Piadina|Focaccia|Pizza|Crêpe|Insalata$|Uova|Frittata|Tigelle|Gnocco|Friselle|Gallette|Cracker|Fette|Toast|Pancake|Waffle|Panino|Patate)/;
const TAZZE = /^(Yogurt|Kefir|Avena|Ricotta|Fiocchi di latte|Gelato|Granola|Latte)/;
const CALDE = /^(Caffè|Tè|Decaffeinato|Tisana)/;
const NEL_CAFFE = /^(Latte|Bevanda vegetale|Panna|Zucchero|Miele|Dolcificante|Limone|Spezie)/;
/** Preparazioni che prendono il nome da quello che c'è dentro: "polpette di tonno". */
const DI_QUALCOSA = /^(Macinato|Spiedini|Tartare|Scaloppine|Cotoletta|Crocchette|Spezzatino|Involtini|Polpette|Bistecca|Manzo magro$|Panino con hamburger)/;
const PANATE = insieme("polpette polpetta cotoletta cotolette crocchette");
const PANINO = insieme("panino panini tramezzino sandwich sfilatino rosetta ciabatta baguette");
const GUSTI = /^(Gelato|Sorbetto|Semifreddo|Ghiacciolo|Frullato|Frappè|Succo|Yogurt|Torta|Crostata)/;
const CONTORNI = /^(Insalata|Verdure miste|Patate|Minestrone)/;
const ZUPPE = insieme("vellutata crema zuppa minestra passato");

/** Quando dopo un cibo base compare "casalingo / fatto in casa / della nonna", passa alla variante fatta in casa. */
const CASALINGHI: Record<string, string> = {
  Crostata: "Crostata casalinga",
  Biscotti: "Biscotti fatti in casa",
  Cookies: "Biscotti fatti in casa",
  "Torta di mele": "Torta di mele casalinga",
  Torta: "Torta allo yogurt casalinga",
  "Torta paradiso": "Torta allo yogurt casalinga",
  "Torta al cioccolato": "Torta al cioccolato casalinga",
  Muffin: "Muffin fatti in casa",
  Ciambella: "Ciambellone fatto in casa",
  Pancake: "Pancake fatti in casa",
  Crêpe: "Crêpe fatte in casa",
  Brownie: "Brownie fatti in casa",
  Tiramisù: "Tiramisù fatto in casa",
  Gelato: "Gelato fatto in casa",
  Marmellata: "Marmellata fatta in casa",
  Nutella: "Crema di nocciole fatta in casa",
  "Crema al cioccolato": "Crema di nocciole fatta in casa",
  "Barretta ai cereali": "Barrette d'avena fatte in casa",
  Granola: "Granola fatta in casa",
  "Yogurt alla frutta": "Yogurt alla frutta fatto in casa",
  "Pane bianco": "Pane fatto in casa",
  "Pane di semola": "Pane fatto in casa",
  "Pane integrale": "Pane integrale fatto in casa",
  Focaccia: "Focaccia fatta in casa",
  Piadina: "Piadina fatta in casa",
  Cracker: "Cracker fatti in casa",
  Grissini: "Grissini fatti in casa",
  Taralli: "Taralli fatti in casa",
  Gnocchi: "Gnocchi fatti in casa",
  "Pasta all'uovo": "Pasta fresca fatta in casa",
  "Pizza margherita": "Pizza fatta in casa",
  "Purè di patate": "Purè fatto in casa",
  Lasagne: "Lasagne fatte in casa",
  "Pasta al pesto": "Pasta al pesto fatto in casa",
  "Panino con hamburger": "Hamburger fatto in casa",
  Cotoletta: "Cotoletta fatta in casa",
  "Pollo fritto": "Nuggets di pollo fatti in casa",
  "Bastoncini di pesce": "Bastoncini di pesce fatti in casa",
  "Burger vegetale": "Burger vegetale fatto in casa",
  Hummus: "Hummus fatto in casa",
  Pesto: "Pesto fatto in casa",
  Maionese: "Maionese fatta in casa",
  Besciamella: "Besciamella fatta in casa",
  Brodo: "Brodo fatto in casa",
  Ketchup: "Ketchup fatto in casa",
  "Tè freddo": "Tè freddo fatto in casa",
  "Tè alla pesca": "Tè freddo fatto in casa",
  "Cioccolata calda": "Cioccolata calda fatta in casa",
};
const PAROLA_CASALINGO = insieme("casalingo casalinga casalinghi casalinghe casereccio casereccia caserecci caserecce");
const PAROLA_FATTO = insieme("fatto fatta fatti fatte");
const PAROLA_NONNA = insieme("casa nonna mamma");

/** Quanti token da `i` formano un'espressione "casalingo / fatto in casa / della nonna". */
function codaCasalinga(tok: Tok[], i: number, fine: number): number {
  const p = (k: number) => (k < fine && tok[k]?.tipo === "parola" ? tok[k].t : undefined);
  const t0 = p(i);
  if (!t0) return 0;
  if (PAROLA_CASALINGO.has(t0)) return 1;
  if (PAROLA_FATTO.has(t0) && (p(i + 1) === "in" || p(i + 1) === "al") && p(i + 2) === "casa") return 3;
  if (t0 === "di" && PAROLA_NONNA.has(p(i + 1) ?? "")) return 2;
  return 0;
}

type Trovato = {
  food: Food;
  da: number;
  a: number;
  parola: string;
  /** Grammi scritti dall'utente. */
  scritti?: number;
  /** Quantità scritta in mezzo al nome: "penne 100 g al ragù". */
  dentro?: number;
  /** Moltiplicatore della porzione: abbondante, piccola, mezza. */
  taglia: number;
  via?: boolean;
};

const dose = (d: Dosi, f: Food) => {
  const g = d[f.categoria];
  return g === undefined ? undefined : Math.min(g, f.porzione);
};

function pesoMisura(misura: string | undefined, food: Food): number {
  const m = misura ? MISURE[misura] : "pezzo";
  if (typeof m === "number") return m === 15 && food.categoria === "grassi" ? 10 : m;
  if (m === "fetta") return /^Pane|^Pancarré/.test(food.nome) ? 35 : food.pezzo;
  return m === "pezzo" ? food.pezzo : food.porzione;
}

// Lettura ----------------------------------------------------------------------------------

/**
 * Legge un pasto scritto a parole, senza AI: riconosce cibi e piatti, le quantità scritte
 * accanto, gli errori di battitura, e compone da solo i piatti che non conosce
 * ("pasta con gamberi e pistacchi", "panino salame e fontina").
 */
export function leggiTesto(testo: string): Lettura | null {
  const tok = spezza(testo.slice(0, 1200));
  for (const x of tok) if (x.tipo === "parola") x.t = correggi(x.t);

  const parola = (i: number) => (tok[i]?.tipo === "parola" ? tok[i].t : undefined);
  /** "100 g" a partire da i. */
  const peso = (i: number) =>
    tok[i]?.tipo === "numero" && parola(i + 1) !== undefined && tok[i + 1].t in UNITA
      ? Number.parseFloat(tok[i].t) * UNITA[tok[i + 1].t]
      : undefined;

  // 1. I nomi, dal più lungo.
  const trovati: Trovato[] = [];
  for (let i = 0; i < tok.length; ) {
    let preso: Trovato | undefined;
    if (!LEGAMI.has(tok[i].t) && tok[i].tipo !== "stacco") {
      const parole: string[] = [];
      let dentro: number | undefined;
      for (let j = i; j < tok.length && parole.length < PIU_LUNGO && tok[j].tipo !== "stacco"; j++) {
        const q = j > i && dentro === undefined ? peso(j) : undefined;
        if (q !== undefined && !LEGAMI.has(tok[j - 1].t) && ["al", "con", "in", "di"].includes(parola(j + 2) ?? "")) {
          dentro = q;
          j++;
          continue;
        }
        parole.push(tok[j].t);
        const food = cerca(parole);
        if (!food || (dentro !== undefined && peso(j + 1) !== undefined)) continue;
        preso = { food, da: i, a: j + 1, parola: tok[i].t, taglia: 1, ...(dentro !== undefined && parole.length > 1 && { dentro }) };
      }
    }
    if (preso) trovati.push(preso);
    i = preso ? preso.a : i + 1;
  }

  // "tonno crudo", "pollo cotto": un modo di cucinare, non il prosciutto.
  for (let i = trovati.length - 1; i > 0; i--) {
    const [p, x] = [trovati[i - 1], trovati[i]];
    if (x.a - x.da === 1 && NEUTRE.has(x.parola) && p.a === x.da && !PANI.test(p.food.nome)) trovati.splice(i, 1);
  }
  if (trovati.length === 0) return null;

  // "pizza margherita fatta in casa", "crostata alla marmellata della nonna": passa alla variante casalinga.
  trovati.forEach((x, n) => {
    const nomeCasalingo = CASALINGHI[x.food.nome];
    if (!nomeCasalingo) return;
    const fine = trovati[n + 1]?.da ?? tok.length;
    const passi = codaCasalinga(tok, x.a, fine);
    if (passi > 0) {
      const variante = PER_NOME.get(nomeCasalingo);
      if (variante) {
        x.food = variante;
        x.a += passi;
      }
    }
  });

  // 2. Le quantità scritte accanto.
  const usati = new Set<number>();
  for (const x of trovati) for (let i = x.da; i < x.a; i++) usati.add(i);
  let confine = 0;
  trovati.forEach((x, n) => {
    const fine = trovati[n + 1]?.da ?? tok.length;
    const salta = (i: number, passo: 1 | -1) => {
      while (i >= confine && i < fine && !usati.has(i) && tok[i].tipo === "parola" && NEUTRE.has(tok[i].t) &&
        !(tok[i].t in MISURE) && !(tok[i].t in NUMERI) && !(tok[i].t in TAGLIA) && tok[i].t !== "senza") i += passo;
      return i;
    };
    if (x.dentro !== undefined) x.scritti = x.dentro;

    // Prima del nome: "200 g di", "2", "un cucchiaio di", "senza".
    let i = x.da - 1;
    if (parola(i) === "di") i--;
    i = salta(i, -1);
    if (i >= confine) {
      const t = tok[i].t;
      if (t === "senza") {
        x.via = true;
        usati.add(i);
      } else if (x.scritti === undefined) {
        const q = i > confine ? peso(i - 1) : undefined;
        const misura = tok[i].tipo === "parola" && t in MISURE ? t : undefined;
        const j = misura ? i - 1 : i;
        const n0 = j >= confine && !usati.has(j)
          ? tok[j].tipo === "numero" ? Number.parseFloat(tok[j].t) : NUMERI[tok[j].t]
          : undefined;
        if (q !== undefined) {
          x.scritti = q;
          usati.add(i).add(i - 1);
        } else if (t in UNITA && tok[i - 1] && i > confine && NUMERI[tok[i - 1].t] !== undefined) {
          x.scritti = NUMERI[tok[i - 1].t] * UNITA[t]; // "un etto di"
          usati.add(i).add(i - 1);
        } else if (misura || n0 !== undefined) {
          if (misura) usati.add(i);
          if (n0 !== undefined) usati.add(j);
          x.scritti = (n0 ?? 1) * pesoMisura(misura, x.food);
          // "un piatto di pasta" e "una carbonara" sono una porzione, non una quantità precisa.
          if ((n0 ?? 1) <= 1 && x.scritti <= x.food.porzione && (!misura || typeof MISURE[misura] === "string")) {
            x.taglia = x.scritti / x.food.porzione;
            x.scritti = undefined;
          }
        }
        for (let k = confine; k < x.da; k++) {
          if (!usati.has(k) && tok[k].tipo === "parola" && tok[k].t in TAGLIA) {
            x.taglia *= TAGLIA[tok[k].t];
            usati.add(k);
          }
        }
      }
    }
    // Dopo il nome: "riso 80 g", "patate: 200 g", "pollo alla griglia 150 g", "uova x2".
    confine = x.a;
    i = x.a;
    while (i < fine && tok[i].tipo === "parola" && !usati.has(i)) {
      if (tok[i].t in TAGLIA && x.scritti === undefined) {
        x.taglia *= TAGLIA[tok[i].t];
        usati.add(i);
      } else if (!NEUTRE.has(tok[i].t) && !LEGAMI.has(tok[i].t) && tok[i].t !== ":" && tok[i].t !== "x") break;
      i++;
    }
    const q = peso(i);
    const delProssimo = i + 2 < tok.length && parola(i + 2) === "di" && i + 3 === trovati[n + 1]?.da && i > x.a;
    if (x.scritti === undefined && q !== undefined && !delProssimo) {
      x.scritti = q;
      usati.add(i).add(i + 1);
      confine = i + 2;
    } else if (x.scritti === undefined && tok[i]?.tipo === "numero" && i < fine && tok[i + 1] && tok[i + 1].t in MISURE) {
      x.scritti = Number(tok[i].t) * pesoMisura(tok[i + 1].t, x.food);
      usati.add(i).add(i + 1);
      confine = i + 2;
    } else if (x.scritti === undefined && tok[i - 1]?.t === "x" && i > x.a && tok[i]?.tipo === "numero") {
      x.scritti = Number(tok[i].t) * x.food.pezzo;
      usati.add(i);
      confine = i + 1;
    }
  });

  /** Come sono legati due cibi vicini, o null se in mezzo c'è altro. */
  const legame = (x: Trovato, y: Trovato): string | null => {
    let l = "";
    for (let i = x.a; i < y.da; i++) {
      if (usati.has(i)) continue;
      const { t, tipo } = tok[i];
      if (tipo === "stacco") l = ",";
      else if (LEGAMI.has(t)) {
        if (l !== ",") l = t === "di" && l ? l : t;
      } else if (!NEUTRE.has(t) && !ZUPPE.has(t)) return null;
    }
    return l;
  };

  // 3. "Carbonara con 100 g di spaghetti" è un piatto solo, pesato a crudo.
  for (let i = 0; i + 1 < trovati.length; i++) {
    const [x, y] = [trovati[i], trovati[i + 1]];
    const l = legame(x, y);
    if (x.food.resa && PRIMI.test(y.food.nome) && y.food.categoria === "cereali" && (l === "di" || l === "con" || l === "")) {
      if (y.scritti !== undefined) x.scritti = y.scritti;
      trovati.splice(i + 1, 1);
    } else if (x.food === y.food && l === "di") {
      x.scritti ??= y.scritti;
      trovati.splice(i + 1, 1);
    }
  }

  // 4. Dosi e condimenti dei piatti composti al volo.
  const grammi = new Map<Trovato, number>();
  const extra: Voce[] = [];
  const presi = trovati.filter((x) => !x.via);
  for (let i = 0; i < presi.length; i++) {
    const b = presi[i];
    if (grammi.has(b)) continue;
    const parti: Trovato[] = [];
    const y = presi[i + 1];
    const primoLegame = y ? legame(b, y) : null;
    if (b.parola === "toast" && primoLegame === "con") b.food = PER_NOME.get("Pancarré")!;
    if (b.parola === "insalatona" && (primoLegame === "con" || primoLegame === "di")) b.food = PER_NOME.get("Insalata")!;
    const { nome, categoria, ingredienti } = b.food;
    /** Un piatto già completo: quello che si aggiunge è un ingrediente in più, il condimento c'è già. */
    const piatto = categoria === "primi" || categoria === "pizza" || categoria === "panini" || categoria === "antipasti";
    const primo = categoria === "primi" || (PRIMI.test(nome) && categoria === "cereali");
    const pane = !primo && (piatto || PANI.test(nome));
    const tazza = TAZZE.test(nome);

    if (y && primoLegame === "di" && DI_QUALCOSA.test(nome) && /^(carne|pesce|verdura|legumi|tuberi|formaggi)$/.test(y.food.categoria)) {
      if (PANATE.has(b.parola)) extra.push({ nome: "Pane bianco", grammi: 15 }, { nome: "Olio di semi", grammi: 8 });
      y.scritti ??= b.scritti;
      presi.splice(i--, 1);
      continue;
    }

    // "gelato al pistacchio", "frullato di banana": un gusto, non un cibo in più.
    if (y && y.scritti === undefined && (categoria === "dolci" || categoria === "bevande" || categoria === "latticini") &&
      (primoLegame === "al" || primoLegame === "di" || (nome === "Gelato" && primoLegame === ""))) {
      const j = i + 1;
      do {
        presi.splice(j, 1);
      } while (presi[j] && presi[j].scritti === undefined && legame(tokenFinto(b, presi[j]), presi[j]) === "e" &&
        /^(frutta|secca|dolci)$/.test(presi[j].food.categoria) && GUSTI.test(nome));
      i--;
      continue;
    }

    if (y && CALDE.test(nome) && NEL_CAFFE.test(y.food.nome) && (primoLegame === "con" || primoLegame === "e")) {
      grammi.set(y, y.scritti ?? Math.min(30, y.food.porzione));
    }

    const dosi = primo ? NEL_PRIMO : pane ? NEL_PANE : tazza ? NELLA_TAZZA : null;
    if (dosi && (primoLegame === "con" || (piatto && primoLegame === "e") || (piatto && pane && primoLegame === ",") || (primoLegame === "al" && !tazza) || (primoLegame === "" && !tazza) || (nome === "Insalata" && primoLegame === "di"))) {
      for (let j = i + 1; j < presi.length; j++) {
        const p = presi[j];
        const l = j === i + 1 ? primoLegame : legame(presi[j - 1], p);
        if (l === null || (l === "di" && j > i + 1)) break;
        if (p.food.nome === "Caprese" && p.scritti === undefined) {
          // "panino con crudo, mozzarella e pomodoro": due ingredienti, non un'insalata.
          p.food = PER_NOME.get("Mozzarella")!;
          presi.splice(j + 1, 0, { ...p, food: PER_NOME.get("Pomodori")! });
        }
        if (dose(dosi, p.food) === undefined && p.food.nome !== "Limone") break;
        if (l === "," && !(pane && nome !== "Insalata") && (p.scritti !== undefined || CONTORNI.test(p.food.nome) || /^(carne|pesce|tuberi)$/.test(p.food.categoria))) break;
        if (piatto && l === "," && (!pane || p.scritti !== undefined || CONTORNI.test(p.food.nome) || !/^(formaggi|salumi|salse|verdura)$/.test(p.food.categoria))) break;
        if (piatto && l === "e" && (p.scritti !== undefined || CONTORNI.test(p.food.nome) || /^(carne|pesce|tuberi|frutta|dolci|latticini)$/.test(p.food.categoria))) break;
        if ((l !== "," || pane) && p.scritti === undefined && ingredienti?.includes(p.food.nome)) grammi.set(p, 0);
        else parti.push(p);
      }
    }

    const conta = (c: Categoria) => parti.filter((p) => p.food.categoria === c).length;
    for (const p of parti) {
      const d = (dose(dosi!, p.food) ?? 10) * (conta(p.food.categoria) > 1 ? 0.7 : 1) * p.taglia;
      grammi.set(p, p.scritti ?? Math.round(d));
    }

    // Se l'utente ha pesato tutto, il condimento lo decide lui.
    const pesato = parti.length > 0 && parti.every((p) => p.scritti !== undefined);
    if (parti.length > 0 && !pesato && !piatto && (primo || nome === "Insalata")) {
      const ha = (n: RegExp) => trovati.some((p) => n.test(p.food.nome));
      if (!parti.some((p) => /^(grassi|salse)$/.test(p.food.categoria)) && !ha(/^(Olio|Burro|Panna)/)) {
        extra.push({ nome: "Olio d'oliva", grammi: primo ? 10 : 8 });
      }
      if (!ha(/^Sale$/)) extra.push({ nome: "Sale", grammi: primo ? 1 : 0.5 });
    }
    if (parti.length > 0 && nome === "Insalata" && primoLegame === "di") {
      // "insalata di finocchi e arance": gli ingredienti sono l'insalata.
      for (const p of parti) if (p.scritti === undefined) grammi.set(p, Math.min(120, p.food.porzione));
      grammi.set(b, 0);
      continue;
    }

    let g = b.scritti ?? b.food.porzione * b.taglia;
    if (b.scritti === undefined && PANINO.has(b.parola) && nome === "Pane bianco" && parti.length > 0) g = 100 * b.taglia;
    if (b.scritti !== undefined && b.food.resa && g < 150) g *= b.food.resa;
    grammi.set(b, g);
  }

  for (let i = 0; i < tok.length; i++) {
    if (!usati.has(i) && tok[i].tipo === "parola" && ZUPPE.has(tok[i].t)) {
      usati.add(i);
      if (i > 0 && LEGAMI.has(tok[i - 1].t)) continue; // "pasta con crema di zucca"
      extra.push({ nome: "Olio d'oliva", grammi: 8 }, { nome: "Sale", grammi: 1 });
    } else if (!usati.has(i) && /^fritt[oaie]$/.test(tok[i].t)) {
      usati.add(i);
      extra.push({ nome: "Olio di semi", grammi: 12 });
    } else if (!usati.has(i) && /^(im)?panat[oaie]$/.test(tok[i].t)) {
      usati.add(i);
      extra.push({ nome: "Pane bianco", grammi: 15 }, { nome: "Uova", grammi: 10 }, { nome: "Olio di semi", grammi: 8 });
    }
  }

  const tutte = [
    ...presi.map((x) => ({ food: x.food, grammi: grammi.get(x) ?? 0 })),
    ...extra.map((v) => ({ food: PER_NOME.get(v.nome)!, grammi: v.grammi })),
  ]
    .map((v) => ({ ...v, grammi: Math.round(Math.min(Math.max(v.grammi, 0), 3000) * 10) / 10 }))
    .filter((v) => v.grammi > 0);
  if (tutte.length === 0) return null;

  const ignoti = tok
    .filter((x, i) => !usati.has(i) && x.tipo === "parola" && x.t.length > 2 && !LEGAMI.has(x.t) && !NEUTRE.has(x.t) &&
      !(x.t in UNITA) && !(x.t in MISURE) && !(x.t in NUMERI) && !(x.t in TAGLIA) && !NON_CIBO.has(x.t))
    .map((x) => x.t);

  return {
    voci: tutte.map((v) => ({ nome: v.food.nome, grammi: v.grammi })),
    nutrienti: somma(tutte),
    ignoti: [...new Set(ignoti)],
  };
}

/** Un segnaposto che finisce subito prima di y, per leggere solo l'ultimo legame. */
function tokenFinto(b: Trovato, y: Trovato): Trovato {
  return { ...b, a: y.da - 1 };
}

/** Ricalcola i nutrienti di una lista di voci. Quelle che non conosce le scarta. */
export function daVoci(voci: Voce[]): { voci: Voce[]; nutrienti: Nutrients } {
  const note = voci.flatMap((v) => {
    const food = PER_NOME.get(v.nome);
    return food && v.grammi > 0 ? [{ food, grammi: Math.min(v.grammi, 3000) }] : [];
  });
  return { voci: note.map((v) => ({ nome: v.food.nome, grammi: v.grammi })), nutrienti: somma(note) };
}

/** Il cibo che si chiama proprio così, articoli e plurali a parte. Per gli ingredienti che scrive l'AI. */
export function riconosci(nome: string): Food | undefined {
  const diretto = PER_NOME.get(nome);
  if (diretto) return diretto;
  const tok = spezza(nome).filter((x) => x.tipo === "parola");
  const trovato = cerca(tok.map((x) => x.t));
  if (trovato) return trovato;
  for (let len = tok.length - 1; len >= 1; len--) {
    const base = cerca(tok.slice(0, len).map((x) => x.t));
    if (!base) continue;
    const nomeCasalingo = CASALINGHI[base.nome];
    if (nomeCasalingo && codaCasalinga(tok, len, tok.length) === tok.length - len) return PER_NOME.get(nomeCasalingo);
  }
  return undefined;
}

/** Suggerimenti mentre si scrive: prima chi comincia così, poi chi lo contiene. */
export function suggerisci(testo: string, quanti = 6): Food[] {
  const q = normalizza(testo);
  if (q.length < 2) return [];
  const punti = (f: Food) => {
    let migliore = 0;
    for (const a of f.alias) {
      const i = a.indexOf(q);
      if (i === 0) migliore = Math.max(migliore, 3 - a.length / 100);
      else if (i > 0 && a[i - 1] === " ") migliore = Math.max(migliore, 2 - a.length / 100);
      else if (i > 0) migliore = Math.max(migliore, 1 - a.length / 100);
    }
    return migliore;
  };
  return FOODS.map((f) => ({ f, p: punti(f) }))
    .filter((x) => x.p > 0)
    .sort((a, b) => b.p - a.p)
    .slice(0, quanti)
    .map((x) => x.f);
}
