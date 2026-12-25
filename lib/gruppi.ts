import { type Categoria, CATEGORIE, FOODS } from "./foods";

/** Tutti i cibi dell'archivio in nove gruppi: quelli che si sfogliano. Le categorie fini restano come filtro dentro al gruppo. */
export const GRUPPI = {
  carboidrati: { nome: "Carboidrati e cereali", esempi: "Pasta, riso, pane, patate", categorie: ["cereali", "tuberi"] },
  proteine: { nome: "Proteine", esempi: "Carne, pesce, uova, legumi", categorie: ["carne", "pesce", "uova", "legumi", "salumi"] },
  latticini: { nome: "Latticini", esempi: "Latte, yogurt, formaggi", categorie: ["latticini", "formaggi"] },
  vegetali: { nome: "Verdura e frutta", esempi: "Contorni, frutta secca, semi", categorie: ["verdura", "contorni", "frutta", "secca"] },
  piatti: { nome: "Piatti italiani", esempi: "Primi, zuppe, secondi, antipasti", categorie: ["primi", "minestre", "secondi", "antipasti"] },
  dolci: { nome: "Fast food e dolci", esempi: "Pizza, panini, torte, colazione", categorie: ["pizza", "panini", "dolci", "colazione"] },
  bevande: { nome: "Bevande", esempi: "Caffè, bibite, vino e birra", categorie: ["bevande", "alcolici"] },
  mondo: { nome: "Dal mondo", esempi: "Sushi, ramen, poke, curry", categorie: ["etnico"] },
  condimenti: { nome: "Condimenti", esempi: "Oli, salse, burro", categorie: ["grassi", "salse"] },
} as const satisfies Record<string, { nome: string; esempi: string; categorie: Categoria[] }>;
export type Gruppo = keyof typeof GRUPPI;

export const eGruppo = (x: string): x is Gruppo => x in GRUPPI;
export const cibiDi = (g: Gruppo) => FOODS.filter((f) => (GRUPPI[g].categorie as readonly Categoria[]).includes(f.categoria));
export const gruppoDi = (c: Categoria): Gruppo =>
  (Object.keys(GRUPPI) as Gruppo[]).find((g) => (GRUPPI[g].categorie as readonly Categoria[]).includes(c))!;
export const nomeCategoria = (c: Categoria | null) => (c ? CATEGORIE[c] : "Confezionato");
