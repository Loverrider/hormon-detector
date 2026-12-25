import { EMPTY, type Nutrients } from "../nutrients";
import { PIATTI } from "./piatti";
import { TABELLA } from "./tabella";

export const CATEGORIE = {
  cereali: "Pane, pasta e cereali",
  tuberi: "Patate e tuberi",
  legumi: "Legumi e soia",
  carne: "Carne",
  salumi: "Salumi",
  pesce: "Pesce",
  uova: "Uova",
  latticini: "Latte e yogurt",
  formaggi: "Formaggi",
  verdura: "Verdura",
  frutta: "Frutta",
  secca: "Frutta secca e semi",
  grassi: "Oli e grassi",
  salse: "Salse e condimenti",
  dolci: "Dolci e snack",
  bevande: "Bevande",
  alcolici: "Alcolici",
  primi: "Primi piatti",
  minestre: "Zuppe e minestre",
  secondi: "Secondi piatti",
  antipasti: "Antipasti e fritti",
  pizza: "Pizza",
  panini: "Panini e fast food",
  etnico: "Dal mondo",
  contorni: "Contorni",
  colazione: "Colazione",
} as const;
export type Categoria = keyof typeof CATEGORIE;

export type Food = {
  /** Nome breve e stabile: sta negli indirizzi (/cibi/pizza-margherita) e nel database. */
  id: string;
  nome: string;
  categoria: Categoria;
  /** Porzione italiana normale, in grammi. */
  porzione: number;
  /** Peso di un'unità: un uovo, un biscotto, una fetta. */
  pezzo: number;
  alias: string[];
  per100: Nutrients;
  /** Quanto pesa nel piatto 1 g di pasta o riso crudo: chi scrive "carbonara 100 g" pesa la pasta. */
  resa?: number;
  regione?: string;
  ingredienti?: string[];
};

export function normalizza(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** "Pasta all'uovo" diventa "pasta-all-uovo". */
export const breve = (nome: string) => normalizza(nome).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const nomi = (nome: string, altri: string) => [...new Set([nome, ...altri.split("|")].map(normalizza).filter(Boolean))];

const EXTRA: Record<string, keyof Nutrients> = {
  k: "potassium", mg: "magnesium", zn: "zinc", om: "omega3", vd: "vitaminD", vc: "vitaminC",
  io: "iodine", se: "selenium", dp: "dairyProtein", caf: "caffeine", alc: "alcohol", upf: "upf",
};

function semplici(): Food[] {
  const out: Food[] = [];
  let categoria: Categoria = "cereali";
  for (const riga of TABELLA.trim().split("\n")) {
    if (riga[0] === "@") {
      categoria = riga.slice(1) as Categoria;
      continue;
    }
    const [nome, porzione, altri, valori, coda = ""] = riga.split(";");
    const n = valori.split(" ").map(Number);
    const x: Record<string, number> = {};
    for (const t of coda.split(" ")) {
      const m = t.match(/^([a-z]+)([\d.]+)$/);
      if (m) x[m[1]] = Number(m[2]);
    }
    const [protein, carbs, sugar, fiber, fat, satFat, salt, gi] = n.slice(-8);
    const per100: Nutrients = {
      ...EMPTY, protein, carbs, sugar, fiber, fat, satFat, salt, gi,
      kcal: n.length === 9 ? n[0] : Math.round(4 * (protein + carbs) + 9 * fat + 2 * fiber + 7 * (x.alc ?? 0)),
      freeSugar: sugar * (x.fs ?? 0),
      dairyProtein: categoria === "latticini" || categoria === "formaggi" ? protein : 0,
    };
    for (const [k, v] of Object.entries(x)) if (EXTRA[k]) per100[EXTRA[k]] = v;
    out.push({
      id: breve(nome), nome, categoria, porzione: Number(porzione), pezzo: x.pz ?? Number(porzione),
      alias: nomi(nome, altri), per100, ...(x.resa && { resa: x.resa }),
    });
  }
  return out;
}

/** Somma pesata: indice glicemico sui carboidrati, ultra-processato sulle calorie. */
export function sommaGrezza(voci: { food: Pick<Food, "per100">; grammi: number }[]): Nutrients {
  const tot = { ...EMPTY };
  let giCarb = 0;
  let upfKcal = 0;
  for (const { food, grammi } of voci) {
    const f = grammi / 100;
    for (const k of Object.keys(tot) as (keyof Nutrients)[]) {
      if (k !== "gi" && k !== "upf") tot[k] += food.per100[k] * f;
    }
    giCarb += food.per100.gi * food.per100.carbs * f;
    upfKcal += food.per100.upf * food.per100.kcal * f;
  }
  tot.gi = tot.carbs > 0 ? giCarb / tot.carbs : 0;
  tot.upf = tot.kcal > 0 ? upfKcal / tot.kcal : 0;
  return tot;
}

const PRIMI_A_CRUDO = /^(Pasta|Riso|Spätzle)/;

function composti(base: Map<string, Food>): Food[] {
  const out: Food[] = [];
  let categoria: Categoria = "primi";
  for (const riga of PIATTI.trim().split("\n")) {
    if (riga[0] === "@") {
      categoria = riga.slice(1) as Categoria;
      continue;
    }
    const [nome, p, altri, regione, ricetta] = riga.split(";");
    const [porzione, pezzo = porzione] = p.split("/").map(Number);
    const voci = ricetta.split(", ").map((i) => {
      const [, ingrediente, grammi] = i.match(/^(.+) ([\d.]+)$/)!;
      const food = base.get(ingrediente);
      if (!food) throw new Error(`${nome}: manca l'ingrediente ${ingrediente}`);
      return { food, grammi: Number(grammi) };
    });
    const tot = sommaGrezza(voci);
    const per100 = { ...tot };
    for (const k of Object.keys(tot) as (keyof Nutrients)[]) {
      const v = k === "gi" || k === "upf" ? tot[k] : (tot[k] * 100) / porzione;
      per100[k] = Math.round(v * 100) / 100;
    }
    const primo = voci[0];
    const aCrudo = categoria === "primi" && primo.grammi >= 80 && PRIMI_A_CRUDO.test(primo.food.nome);
    out.push({
      id: breve(nome), nome, categoria, porzione, pezzo, alias: nomi(nome, altri), per100,
      ingredienti: voci.map((v) => v.food.nome),
      ...(regione && { regione }),
      ...(aCrudo && { resa: porzione / primo.grammi }),
    });
  }
  return out;
}

const SEMPLICI = semplici();
export const FOODS: Food[] = [...SEMPLICI, ...composti(new Map(SEMPLICI.map((f) => [f.nome, f])))];
export const PER_NOME = new Map(FOODS.map((f) => [f.nome, f]));
export const PER_ID = new Map(FOODS.map((f) => [f.id, f]));
/** Quanti nomi diversi riconosce l'archivio. */
export const N_NOMI = FOODS.reduce((n, f) => n + f.alias.length, 0);
