import type { Food } from "./cibi/archivio";
import { PER_NOME } from "./cibi/archivio";

export const SENSIBILITA = {
  latte: "Latte e lattosio",
  glutine: "Glutine",
  uova: "Uova",
  pesce: "Pesce e crostacei",
  guscio: "Frutta a guscio e arachidi",
  carne: "Carne e salumi",
} as const;
export type Sensibilita = keyof typeof SENSIBILITA;

const GLUTINE = /pasta(?! di legumi| senza)|pane|farro|orzo|avena|couscous|bulgur|segale|farina (?:bianca|integrale)|crusca|cracker|grissini|taralli|friselle|focaccia|piadina|pancarré|tigelle|gnocc|tortellini|ravioli|spätzle|pizza|seitan|cornflakes|granola|biscott|cornetto|torta|crostata|panettone|pandoro|muffin|plumcake|ciambell|pancake|crêpe|waffle|ciambella|cannolo|cassata|sfogliatella|babà|zeppola|chiacchiere|pastiera|millefoglie|profiteroles|cheesecake|tiramisù|cantucci|savoiardi|wafer|merendina|brownie|cookies|maritozzo|pan di|birra|salsa di soia|teriyaki|besciamella|würstel|cotoletta|bastoncini|fritt|panino|toast|hot dog|hamburger|kebab|trapizzino|noodles|ramen|fette biscottate/i;
const SENZA = /senza glutine|di riso|di mais/i;
const UOVA = /uov|frittata|tuorlo|albumi|maionese|tonnata|all'uovo|tortellini|ravioli|torta|tiramisù|crostata|panettone|pandoro|muffin|pancake|crêpe|waffle|ciambella|sfogliatella|babà|zeppola|chiacchiere|pastiera|millefoglie|profiteroles|cheesecake|crème|savoiardi|cantucci|meringhe|macaron|brownie|cookies|biscott|pasta frolla|semifreddo|gelato|cassata|cannolo|maritozzo|pan di/i;
const LATTE = /latte|burro|panna|besciamella|whey|yogurt|kefir|gelato|cioccolato|nutella|tiramisù|torta|crostata|panettone|pandoro|muffin|pancake|crêpe|waffle|cannolo|cassata|cheesecake|cappuccino|macchiato|frappè|cioccolata|al formaggio|pesto|tzatziki|cornetto|merendina|brownie|cookies|budino|semifreddo|millefoglie|profiteroles|pastiera|sfogliatella|zeppola|maritozzo|biscott|purè|ghee/i;
const GUSCIO = /noc[ie]|mandorl|nocciol|pistacch|anacard|arachid|pinoli|pecan|pesto|nutella|torrone|cantucci|granola|macaron|cioccolatini|crema al cioccolato|pastiera/i;

/** Quello che il nome da solo non dice: piatti unici senza ricetta scomposta e basi già pronte. */
export const ANCHE: Record<Sensibilita, Set<string>> = {
  latte: new Set([
    "Pizza margherita", "Pizza con salumi", "Lasagne", "Risotto", "Pasta alla carbonara", "Pasta all'amatriciana", "Panino con hamburger", "Panino farcito", "Fast food menu", "Kebab", "Insalatona proteica",
    "Tortellini", "Ravioli", "Gnocchi alla romana", "Spätzle", "Pancarré", "Tigelle", "Gnocco fritto", "Pasta sfoglia", "Pasta frolla", "Pasta brisé", "Olive ascolane", "Würstel",
    "Barretta proteica", "Barretta ai cereali", "Crème caramel", "Babà", "Ciambella", "Chiacchiere", "Cantucci", "Wafer", "Macaron", "Cioccolatini", "Pan di zenzero", "Caffè al ginseng",
  ]),
  glutine: new Set(["Lasagne", "Fast food menu", "Sushi", "Poke", "Barretta ai cereali", "Salame di cioccolato", "Peperoni imbottiti"]),
  uova: new Set([
    "Pasta alla carbonara", "Lasagne", "Panino con hamburger", "Fast food menu", "Ramen", "Insalatona proteica", "Cornetto", "Merendina", "Wafer", "Torrone", "Salame di cioccolato", "Spätzle",
    "Arancino", "Supplì", "Tempura", "Katsu curry", "Vitello alla milanese con rucola", "Baccalà fritto", "Moussaka", "Granita con brioche",
  ]),
  pesce: new Set(["Sashimi", "Zuppa di miso", "Salsa verde", "Caesar salad", "Ramen"]),
  guscio: new Set(["Mortadella", "Cassata", "Wafer", "Brownie", "Barretta ai cereali", "Barretta proteica"]),
  carne: new Set(["Pasta alla carbonara", "Pasta all'amatriciana", "Pasta al ragù", "Lasagne", "Tortellini", "Pizza con salumi", "Panino con hamburger", "Panino farcito", "Fast food menu", "Kebab", "Ramen", "Insalatona proteica", "Brodo"]),
};

function semplice(f: Pick<Food, "nome" | "categoria">, s: Sensibilita): boolean {
  if (ANCHE[s].has(f.nome)) return true;
  switch (s) {
    case "latte":
      return f.categoria === "formaggi" || (f.categoria === "latticini" ? !/vegetale|vegane|soia/i.test(f.nome) : LATTE.test(f.nome) && !/cocco|di arachidi|di soia/i.test(f.nome));
    case "glutine":
      return GLUTINE.test(f.nome) && !SENZA.test(f.nome);
    case "uova":
      return f.categoria === "uova" || UOVA.test(f.nome);
    case "pesce":
      return f.categoria === "pesce" || /tonn|acciug|sushi|poke|bottarga|pesce/i.test(f.nome);
    case "guscio":
      return (f.categoria === "secca" && !/^(Semi|Castagne)/.test(f.nome)) || GUSCIO.test(f.nome);
    case "carne":
      return f.categoria === "carne" || f.categoria === "salumi";
  }
}

/**
 * Quello che di solito contiene un cibo, fra le cose segnate nel profilo. Guarda il nome e gli ingredienti
 * della ricetta: aiuta a scegliere, non è un controllo degli allergeni.
 */
export function contiene(f: Pick<Food, "nome" | "categoria" | "ingredienti">, scelte: readonly Sensibilita[]): Sensibilita[] {
  const parti = [f, ...(f.ingredienti ?? []).flatMap((n) => PER_NOME.get(n) ?? [])];
  return scelte.filter((s) => parti.some((p) => semplice(p, s)));
}
