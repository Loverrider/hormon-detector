import type { Categoria, Food } from "./cibi/archivio";

/** Quello che serve per tradurre i grammi in stoviglie: vale per l'archivio, i prodotti e le righe lette dall'AI. */
export type Misurabile = { nome: string; categoria: Categoria | null; porzione: number; pezzo: number };

export type Segno = "piatto" | "pugno" | "cucchiaio" | "cucchiaino" | "bustina" | "bicchiere" | "tazza" | "fetta" | "pezzo" | "goccia";
export type Ancora = { nome: string; misura: string; grammi: number; segno: Segno };
type Unita = { uno: string; piu: string; grammi: number; passo: number; segno: Segno };

const PANE = /^(Pane (?!arabo|carasau|fritto|azzimo|e |burro)|Pancarré)/;
const FRUTTI = /^(Banana|Mela$|Arancia|Kiwi|Datteri|Pera$|Fichi|Pesca$|Albicocche|Prugne|Cachi|Mandarini|Pompelmo|Mango)/;
const A_FETTE = /^(Torta|Crostata|Panettone|Pandoro|Cassata|Pastiera|Cheesecake|Tiramisù|Millefoglie|Semifreddo|Plumcake|Ciambellone)/;
const A_PEZZI = /^(Cornetto|Muffin|Ciambella|Cannolo|Sfogliatella|Babà|Zeppola|Merendina|Brownie|Maritozzo|Ghiacciolo|Barretta|Waffle)/;
const A_PIATTI = new Set<Categoria>(["cereali", "tuberi", "legumi", "verdura", "contorni", "primi", "minestre", "etnico"]);
const AMIDI = new Set<Categoria>(["cereali", "tuberi", "primi"]);

/** L'unità con cui quel cibo si conta a tavola. */
function unita({ nome, categoria, porzione, pezzo }: Misurabile): Unita {
  const u = (uno: string, piu: string, grammi: number, segno: Segno, passo = 1): Unita => ({ uno, piu, grammi, passo, segno });
  if (PANE.test(nome)) return u("fetta", "fette", 35, "fetta");
  if (/^(Uova|Uovo)/.test(nome) && pezzo <= 60) return u("uovo", "uova", pezzo, "pezzo");
  if (nome === "Tuorlo") return u("tuorlo", "tuorli", pezzo, "pezzo");
  if (nome === "Zucchero") return u("bustina", "bustine", 5, "bustina");
  if (nome === "Sale") return u("pizzico", "pizzichi", 0.5, "cucchiaino");
  if (/^(Miele|Marmellata|Nutella|Crema al cioccolato|Crema di nocciole|Semi|Burro di arachidi|Salsa di soia)/.test(nome)) return u("cucchiaio", "cucchiai", porzione, "cucchiaio");
  if (nome === "Sottilette") return u("fetta", "fette", pezzo, "fetta");
  if (/^(Whey|Proteine vegane)/.test(nome)) return u("misurino", "misurini", 30, "cucchiaio");
  if (categoria === "grassi") return u("cucchiaio", "cucchiai", 10, "cucchiaio", 0.5);
  if (categoria === "salse" && porzione >= 5 && porzione <= 50 && nome !== "Dado") return u("cucchiaio", "cucchiai", 15, "cucchiaio");
  if (categoria === "latticini") {
    if (/^Yogurt/.test(nome) && porzione <= 170) return u("vasetto", "vasetti", porzione, "tazza");
    if (porzione === 200) return u("bicchiere", "bicchieri", 200, "bicchiere", 0.5);
  }
  if (categoria === "bevande") {
    if (/^(Caffè|Decaffeinato)/.test(nome) && porzione <= 60) return u("tazzina", "tazzine", porzione, "tazza");
    if (/^(Cappuccino|Caffè americano|Tè$|Tè matcha|Tisana|Cioccolata calda|Latte macchiato)/.test(nome)) return u("tazza", "tazze", porzione, "tazza");
    if (porzione === 330 || /^Energy/.test(nome)) return u("lattina", "lattine", porzione, "bicchiere");
    return u("bicchiere", "bicchieri", porzione > 300 ? 200 : porzione, "bicchiere", 0.5);
  }
  if (categoria === "alcolici") {
    if (/^(Vino$|Prosecco|Spumante)/.test(nome)) return u("calice", "calici", porzione, "bicchiere");
    if (porzione === 330) return u("bottiglietta", "bottigliette", 330, "bicchiere", 0.5);
    return porzione <= 60 ? u("bicchierino", "bicchierini", porzione, "bicchiere") : u("bicchiere", "bicchieri", porzione, "bicchiere");
  }
  if (categoria === "frutta" && FRUTTI.test(nome)) return u("frutto", "frutti", pezzo, "pezzo");
  if (nome === "Mozzarella" || nome === "Mozzarella di bufala" || nome === "Burrata") return u("intera", "intere", porzione, "pezzo", 0.5);
  if (categoria === "pizza" && porzione >= 300) return u("pizza", "pizze", porzione, "piatto", 0.25);
  if (nome === "Pizza al taglio") return u("trancio", "tranci", porzione, "fetta", 0.5);
  if (/^(Panino|Hamburger|Hot dog|Toast|Piadina|Trapizzino)/.test(nome)) return u(nome === "Toast prosciutto e formaggio" ? "toast" : "intero", nome === "Toast prosciutto e formaggio" ? "toast" : "interi", porzione, "pezzo", 0.5);
  if (categoria === "dolci" && A_FETTE.test(nome)) return u("fetta", "fette", porzione, "fetta", 0.5);
  if (categoria === "dolci" && A_PEZZI.test(nome)) return u("pezzo", "pezzi", porzione, "pezzo");
  if (pezzo > 0 && pezzo < porzione) return u("pezzo", "pezzi", pezzo, "pezzo");
  if (categoria === "secca" && porzione >= 20) return u("manciata", "manciate", porzione, "pugno", 0.5);
  if (categoria && A_PIATTI.has(categoria)) return u("piatto", "piatti", porzione, "piatto", 0.5);
  return u("porzione", "porzioni", porzione, "piatto", 0.5);
}

const FRAZIONI: Record<number, string> = { 0.25: "¼", 0.5: "½", 0.75: "¾" };

/** "½ piatto", "1 piatto", "2½ fette". Se i grammi non corrispondono a un quarto preciso non dice niente. */
export function inMisura(m: Misurabile, grammi: number): string | null {
  const u = unita(m);
  const n = Math.round((grammi / u.grammi) * 4) / 4;
  if (n <= 0 || n > 24 || Math.abs(n * u.grammi - grammi) > Math.max(0.6, grammi * 0.03)) return null;
  // "1¾ fette" non lo dice nessuno: i quarti valgono sotto l'intero e per la pizza.
  if (n > 1 && (n * 2) % 1 && u.passo !== 0.25) return null;
  const [intero, resto] = [Math.floor(n), n % 1];
  return `${intero || ""}${resto ? FRAZIONI[resto] : ""} ${n > 1 ? u.piu : u.uno}`;
}

/** Di quanto cambia la quantità a ogni tocco. */
export const passo = (m: Misurabile): number => {
  const u = unita(m);
  return Math.max(0.5, Math.round(u.grammi * u.passo * 10) / 10);
};

const tondo = (g: number) => (g >= 50 ? Math.round(g / 5) * 5 : g >= 10 ? Math.round(g) : Math.round(g * 10) / 10);

export const haAmidi = (m: Misurabile) => m.categoria !== null && AMIDI.has(m.categoria);

/** Tre porzioni da riconoscere a occhio, più le unità naturali di quel cibo. */
export function ancoreDi(m: Misurabile): Ancora[] {
  const u = unita(m);
  if (PANE.test(m.nome)) {
    return [
      { nome: "Piccola", misura: "1 fetta", grammi: 35, segno: "fetta" },
      { nome: "Standard", misura: "2 fette o 1 rosetta", grammi: 70, segno: "fetta" },
      { nome: "Abbondante", misura: "4 fette", grammi: 140, segno: "fetta" },
    ];
  }
  if (u.uno === "piatto" && haAmidi(m)) {
    return [
      { nome: "Piccola", misura: "1 pugno", grammi: tondo(m.porzione * 0.75), segno: "pugno" },
      { nome: "Standard", misura: "1 piatto", grammi: m.porzione, segno: "piatto" },
      { nome: "Abbondante", misura: "2 pugni", grammi: tondo(m.porzione * 1.75), segno: "pugno" },
    ];
  }
  const quanti = u.uno === "piatto" || u.uno === "porzione" || u.passo < 1 ? [0.5, 1, 1.5] : unitaPerPorzione(m, u);
  return quanti.map((q, i) => {
    const grammi = tondo(u.grammi * q);
    return { nome: ["Piccola", "Standard", "Abbondante"][i], misura: inMisura(m, grammi) ?? `${q} ${u.piu}`, grammi, segno: u.segno };
  });
}

/** Per i cibi che si contano: poco, normale, tanto. Normale è la porzione dell'archivio. */
function unitaPerPorzione(m: Misurabile, u: Unita): number[] {
  const normale = Math.max(1, Math.round(m.porzione / u.grammi));
  return normale === 1 ? [0.5, 1, 2] : [Math.max(1, Math.round(normale / 2)), normale, Math.ceil(normale * 1.5)];
}

export const misurabile = (f: Pick<Food, "nome" | "categoria" | "porzione" | "pezzo">): Misurabile => f;
