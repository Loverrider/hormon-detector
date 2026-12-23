import { EMPTY, type Nutrients, sanitize } from "./nutrients";

type Extra = Partial<{
  fs: number; // quota di zuccheri liberi sul totale zuccheri
  k: number; // potassio mg
  mg: number; // magnesio mg
  zn: number; // zinco mg
  o3: number; // EPA + DHA g
  vd: number; // vitamina D µg
  vc: number; // vitamina C mg
  io: number; // iodio µg
  se: number; // selenio µg
  dp: number; // proteine del latte g
  caf: number; // caffeina mg
  alc: number; // alcol g
  upf: number; // 0-1
  pezzo: number; // peso di un'unità, se diverso dalla porzione
}>;

/** Valori medi per 100 g: [kcal, proteine, carboidrati, zuccheri, fibre, grassi, saturi, sale, IG] */
type Row = [
  nome: string,
  porzione: number,
  alias: string,
  base: [number, number, number, number, number, number, number, number, number],
  extra?: Extra,
];

export type Food = {
  nome: string;
  porzione: number;
  pezzo: number;
  alias: string[];
  per100: Nutrients;
};

// Valori medi arrotondati da tabelle di composizione (CREA, USDA). Pasta, riso e
// cereali sono a crudo, come si pesano in cucina.
const ROWS: Row[] = [
  // Cereali
  ["Pasta", 80, "pasta|spaghetti|penne|fusilli|rigatoni|maccheroni|linguine|tagliatelle|bucatini", [353, 12, 71, 3, 3, 1.5, 0.3, 0.01, 50], { k: 190, mg: 50, zn: 1.3, se: 40 }],
  ["Pasta integrale", 80, "pasta integrale|spaghetti integrali|penne integrali", [345, 13.5, 63, 3, 8.5, 2.5, 0.4, 0.01, 40], { k: 390, mg: 120, zn: 2.7, se: 45 }],
  ["Riso bianco", 80, "riso|riso bianco|riso arborio|risotto bianco", [345, 7, 78, 0.2, 1.2, 0.6, 0.2, 0.01, 70], { k: 100, mg: 28, zn: 1.2, se: 12 }],
  ["Riso basmati", 80, "riso basmati|basmati", [349, 8.5, 77, 0.2, 1.4, 0.7, 0.2, 0.01, 56], { k: 110, mg: 30, zn: 1.3, se: 14 }],
  ["Riso integrale", 80, "riso integrale|riso venere|riso nero", [355, 7.8, 73, 0.9, 3.8, 2.7, 0.6, 0.01, 50], { k: 250, mg: 130, zn: 2, se: 18 }],
  ["Farro", 80, "farro|orzo|orzo perlato", [340, 13, 66, 2.5, 8, 2.2, 0.4, 0.01, 40], { k: 400, mg: 125, zn: 3, se: 12 }],
  ["Quinoa", 70, "quinoa", [368, 14, 60, 3, 7, 6, 0.7, 0.01, 53], { k: 560, mg: 197, zn: 3.1, se: 8 }],
  ["Couscous", 70, "couscous|cous cous|bulgur", [360, 12.5, 72, 0.8, 5, 1.2, 0.2, 0.02, 60], { k: 170, mg: 45, zn: 0.9, se: 60 }],
  ["Avena", 50, "avena|fiocchi d'avena|fiocchi di avena|porridge|oatmeal", [370, 13.5, 59, 1, 10, 7, 1.2, 0.01, 52], { k: 400, mg: 138, zn: 3.6, se: 29 }],
  ["Pane bianco", 60, "pane|pane bianco|panino|pagnotta|ciabatta|baguette|rosetta", [270, 9, 54, 3, 3, 1.5, 0.3, 1.3, 72], { k: 110, mg: 22, zn: 0.8, se: 20 }],
  ["Pane integrale", 60, "pane integrale|pane di segale|pane ai cereali", [243, 10, 43, 3.5, 7, 3, 0.5, 1.2, 55], { k: 250, mg: 76, zn: 1.8, se: 30 }],
  ["Pancarré", 50, "pancarre|pan bauletto|pane in cassetta|toast", [270, 8, 49, 5, 3.5, 4, 0.8, 1.2, 74], { fs: 0.9, k: 120, mg: 24, upf: 1 }],
  ["Focaccia", 100, "focaccia|pizza bianca|schiacciata", [310, 8, 45, 2, 2.5, 11, 1.8, 1.9, 70], { k: 120, mg: 20, zn: 0.7, se: 18 }],
  ["Gallette di riso", 20, "gallette|galletta|gallette di riso", [385, 8, 81, 0.5, 3.5, 3, 0.6, 0.4, 82], { k: 260, mg: 120, zn: 2.5, upf: 0.4, pezzo: 9 }],
  ["Cracker", 30, "cracker|crackers|grissini|taralli", [430, 10, 68, 3, 3.5, 13, 2.5, 2, 70], { k: 130, mg: 25, upf: 0.8 }],
  ["Piadina", 110, "piadina|wrap|tortilla", [310, 8, 50, 2, 3, 9, 3, 1.5, 66], { k: 110, mg: 20, upf: 0.5 }],
  ["Cornflakes", 40, "cornflakes|corn flakes|cereali|cereali da colazione", [380, 7, 84, 12, 3, 1, 0.3, 1.1, 80], { fs: 1, k: 100, mg: 20, vd: 4, upf: 1 }],
  ["Granola", 50, "granola|muesli|cereali croccanti", [450, 9, 62, 20, 7, 17, 4, 0.3, 58], { fs: 0.8, k: 380, mg: 95, zn: 2.2, upf: 0.8 }],
  ["Gnocchi", 180, "gnocchi", [150, 3.8, 32, 0.8, 2, 0.4, 0.1, 0.9, 68], { k: 280, mg: 18, upf: 0.3 }],
  ["Polenta", 200, "polenta", [85, 2, 18, 0.2, 1.3, 0.5, 0.1, 0.4, 68], { k: 40, mg: 12 }],

  // Tuberi e legumi
  ["Patate", 200, "patate|patata|patate lesse|patate al forno|pure|purea", [85, 2, 18, 1, 2, 0.6, 0.1, 0.3, 72], { k: 430, mg: 23, vc: 14 }],
  ["Patatine fritte", 130, "patatine fritte|patate fritte|patatine|french fries", [310, 3.4, 40, 0.5, 3.8, 15, 2, 1.2, 75], { k: 570, mg: 32, vc: 8, upf: 0.7 }],
  ["Patatine in busta", 40, "chips|patatine in busta|patatine san carlo|patatine in sacchetto", [535, 6.5, 50, 1, 4.5, 34, 4, 1.4, 70], { k: 1200, mg: 60, vc: 10, upf: 1 }],
  ["Patate dolci", 200, "patate dolci|patata dolce|batata|patate americane", [88, 1.6, 20, 5, 3, 0.1, 0, 0.1, 61], { k: 390, mg: 26, vc: 12 }],
  ["Ceci", 150, "ceci|hummus di ceci", [130, 7.5, 19, 2, 6.5, 2.6, 0.3, 0.3, 30], { k: 250, mg: 42, zn: 1.3, se: 4 }],
  ["Hummus", 50, "hummus", [270, 7, 15, 1, 6, 19, 2.6, 1.1, 25], { k: 230, mg: 70, zn: 1.4, upf: 0.2 }],
  ["Lenticchie", 150, "lenticchie|lenticchia|zuppa di lenticchie", [110, 8.5, 17, 1.5, 7.5, 0.5, 0.1, 0.3, 30], { k: 360, mg: 36, zn: 1.3, se: 3 }],
  ["Fagioli", 150, "fagioli|fagioli borlotti|cannellini|zuppa di legumi", [110, 7.5, 17, 1, 7.5, 0.6, 0.1, 0.5, 32], { k: 370, mg: 45, zn: 1, se: 2 }],
  ["Piselli", 120, "piselli|fave", [78, 5.5, 11, 4, 5.5, 0.4, 0.1, 0.2, 45], { k: 220, mg: 32, zn: 1, vc: 20 }],
  ["Tofu", 125, "tofu|tempeh|seitan", [130, 14, 2.5, 0.6, 1.5, 8, 1.2, 0.05, 15], { k: 170, mg: 45, zn: 1.4, se: 13 }],
  ["Edamame", 100, "edamame|soia", [121, 12, 9, 2.2, 5, 5, 0.6, 0.1, 18], { k: 436, mg: 64, zn: 1.4 }],

  // Carne
  ["Petto di pollo", 150, "pollo|petto di pollo|pollo alla griglia|tacchino|fesa di tacchino|pollo arrosto", [150, 29, 0, 0, 0, 3.5, 1, 0.2, 0], { k: 330, mg: 29, zn: 1, se: 26, io: 5 }],
  ["Pollo fritto", 180, "pollo fritto|nuggets|nugget|crocchette di pollo|cotoletta di pollo|chicken wings|alette di pollo", [270, 18, 14, 0.5, 1, 16, 3, 1.4, 70], { k: 260, mg: 24, zn: 0.9, se: 20, upf: 0.8 }],
  ["Manzo magro", 150, "manzo|bistecca|bistecca di manzo|tagliata|filetto|fettina|roast beef|carne rossa|carne|vitello", [180, 28, 0, 0, 0, 7.5, 3, 0.2, 0], { k: 350, mg: 24, zn: 5.5, se: 25, vd: 0.2, io: 5 }],
  ["Macinato di manzo", 150, "macinato|hamburger di manzo|svizzera|polpette|polpetta", [235, 24, 1, 0, 0, 15, 6, 0.4, 0], { k: 310, mg: 20, zn: 5, se: 21 }],
  ["Maiale", 150, "maiale|lonza|arista|braciola|costine|pulled pork|porchetta", [215, 26, 0, 0, 0, 12, 4.3, 0.5, 0], { k: 360, mg: 25, zn: 2.4, se: 35, vd: 0.7 }],
  ["Agnello", 150, "agnello|abbacchio", [240, 25, 0, 0, 0, 15, 6.8, 0.2, 0], { k: 310, mg: 23, zn: 4.5, se: 26 }],
  ["Fegato", 120, "fegato", [175, 27, 5, 0, 0, 5, 1.7, 0.2, 0], { k: 350, mg: 21, zn: 5, se: 36, vd: 1.2, vc: 2, io: 14 }],
  ["Prosciutto crudo", 60, "prosciutto crudo|crudo|speck|bresaola", [215, 28, 0.3, 0, 0, 11, 3.8, 5, 0], { k: 500, mg: 25, zn: 2.5, se: 20, upf: 0.3 }],
  ["Prosciutto cotto", 60, "prosciutto cotto|prosciutto|affettato di tacchino", [135, 20, 1.2, 1, 0, 5.5, 2, 1.8, 0], { fs: 1, k: 300, mg: 20, zn: 1.8, upf: 1 }],
  ["Salame", 50, "salame|salumi|affettati|mortadella|soppressata|salamino|capocollo|coppa", [390, 24, 1.5, 0.5, 0, 32, 11.5, 3.9, 0], { k: 400, mg: 20, zn: 3, se: 18, upf: 1 }],
  ["Salsiccia", 120, "salsiccia|salsicce|wurstel|hot dog", [300, 16, 1, 0.5, 0, 26, 9, 2.2, 0], { k: 250, mg: 17, zn: 2.2, se: 16, upf: 0.9 }],
  ["Pancetta", 40, "pancetta|bacon|guanciale|lardo", [450, 15, 0.7, 0.3, 0, 43, 15, 2.8, 0], { k: 220, mg: 14, zn: 1.6, se: 18, upf: 0.7 }],

  // Pesce
  ["Salmone", 150, "salmone|salmone al forno|trancio di salmone", [206, 22, 0, 0, 0, 13, 2.6, 0.15, 0], { k: 380, mg: 30, zn: 0.4, o3: 2.1, vd: 11, io: 14, se: 41 }],
  ["Salmone affumicato", 60, "salmone affumicato", [170, 22, 0.5, 0.3, 0, 9, 1.8, 3, 0], { k: 330, mg: 26, o3: 1.8, vd: 10, io: 12, se: 32, upf: 0.3 }],
  ["Tonno in scatola", 80, "tonno|tonno in scatola|tonno al naturale|tonno sott'olio", [150, 25, 0, 0, 0, 5.5, 0.9, 1, 0], { k: 240, mg: 27, zn: 0.7, o3: 0.3, vd: 2.5, io: 12, se: 70 }],
  ["Sgombro", 130, "sgombro|sarde|sardine|alici fresche|aringa|pesce azzurro", [205, 20, 0, 0, 0, 14, 3.4, 0.3, 0], { k: 350, mg: 40, zn: 0.9, o3: 2, vd: 9, io: 45, se: 44 }],
  ["Merluzzo", 170, "merluzzo|pesce bianco|nasello|platessa|sogliola|pesce", [85, 19, 0, 0, 0, 0.8, 0.2, 0.25, 0], { k: 400, mg: 30, zn: 0.5, o3: 0.2, vd: 1.2, io: 110, se: 33 }],
  ["Orata o branzino", 170, "orata|branzino|spigola|pesce al forno|pesce alla griglia", [125, 21, 0, 0, 0, 4.5, 1, 0.25, 0], { k: 370, mg: 30, zn: 0.5, o3: 0.7, vd: 4, io: 30, se: 36 }],
  ["Gamberi", 130, "gamberi|gamberetti|scampi|gamberoni|mazzancolle", [92, 20, 0.5, 0, 0, 1.2, 0.3, 0.8, 0], { k: 230, mg: 37, zn: 1.5, o3: 0.3, io: 35, se: 38 }],
  ["Cozze e vongole", 150, "cozze|vongole|frutti di mare|ostriche|ostrica", [90, 13, 4, 0, 0, 2.3, 0.5, 1, 0], { k: 320, mg: 35, zn: 3.5, o3: 0.5, vd: 1, io: 120, se: 50 }],
  ["Calamari fritti", 150, "calamari fritti|frittura di pesce|fritto misto|bastoncini di pesce", [235, 14, 15, 0.5, 0.8, 13, 2, 1.3, 65], { k: 220, mg: 28, zn: 1.2, o3: 0.3, io: 25, se: 35, upf: 0.3 }],

  // Uova e latticini
  ["Uova", 110, "uova|uovo|uova strapazzate|frittata|omelette|uovo sodo|uova sode", [145, 12.5, 0.7, 0.4, 0, 10, 3.1, 0.35, 0], { k: 135, mg: 12, zn: 1.2, vd: 2, io: 50, se: 30, pezzo: 55 }],
  ["Albumi", 150, "albumi|albume", [48, 11, 0.7, 0.7, 0, 0.2, 0, 0.42, 0], { k: 160, mg: 11, se: 20 }],
  ["Latte intero", 200, "latte|latte intero", [64, 3.3, 4.8, 4.8, 0, 3.6, 2.2, 0.1, 31], { k: 150, mg: 11, zn: 0.4, io: 15, se: 3, dp: 3.3 }],
  ["Latte scremato", 200, "latte scremato|latte parzialmente scremato", [42, 3.4, 5, 5, 0, 0.9, 0.6, 0.1, 32], { k: 160, mg: 11, zn: 0.4, io: 15, se: 3, dp: 3.4 }],
  ["Bevanda vegetale", 200, "latte di soia|latte di avena|latte di mandorla|bevanda vegetale|latte vegetale", [42, 1.5, 5, 3, 0.7, 1.7, 0.2, 0.1, 55], { fs: 0.8, k: 90, mg: 10, upf: 0.8 }],
  ["Yogurt greco", 170, "yogurt greco|skyr|fage", [75, 9.5, 3.8, 3.8, 0, 2.2, 1.4, 0.1, 12], { k: 145, mg: 11, zn: 0.6, io: 30, se: 10, dp: 9.5 }],
  ["Yogurt bianco", 125, "yogurt|yogurt bianco|kefir", [62, 3.8, 4.7, 4.7, 0, 3.2, 2.1, 0.1, 25], { k: 170, mg: 13, zn: 0.6, io: 25, se: 3, dp: 3.8 }],
  ["Yogurt alla frutta", 125, "yogurt alla frutta|yogurt fragola|budino|dessert al cucchiaio", [98, 3.2, 14.5, 13.5, 0.2, 3, 2, 0.1, 40], { fs: 0.7, k: 160, mg: 12, io: 20, dp: 3.2, upf: 0.9 }],
  ["Mozzarella", 125, "mozzarella|burrata|stracciatella|fior di latte", [255, 18, 1.5, 0.8, 0, 19.5, 12.5, 0.6, 0], { k: 80, mg: 15, zn: 2.8, io: 20, se: 14, dp: 18 }],
  ["Parmigiano", 20, "parmigiano|grana|grana padano|pecorino|formaggio grattugiato", [400, 33, 0, 0, 0, 30, 19.5, 1.8, 0], { k: 100, mg: 43, zn: 4, io: 30, se: 12, dp: 33 }],
  ["Formaggio stagionato", 50, "formaggio|formaggi|provolone|asiago|fontina|cheddar|scamorza|gorgonzola|emmental|sottiletta|sottilette", [360, 24, 1, 0.5, 0, 29, 18.5, 1.8, 0], { k: 90, mg: 28, zn: 3.5, io: 25, se: 14, dp: 24 }],
  ["Ricotta", 100, "ricotta|fiocchi di latte|philadelphia|formaggio spalmabile|stracchino", [150, 10, 3.5, 3, 0, 10.5, 6.8, 0.4, 20], { k: 110, mg: 11, zn: 0.8, io: 15, se: 10, dp: 10 }],
  ["Whey", 30, "whey|proteine in polvere|proteine whey|shake proteico|frullato proteico", [390, 78, 8, 6, 0, 6, 3, 0.8, 20], { k: 500, mg: 60, zn: 1.5, se: 15, dp: 78, upf: 1 }],
  ["Gelato", 120, "gelato|coppa gelato|cono|cornetto algida", [205, 3.8, 25, 22, 0.6, 10.5, 6.5, 0.15, 57], { fs: 0.85, k: 180, mg: 16, zn: 0.5, io: 15, dp: 3.5, upf: 0.6 }],

  // Verdura
  ["Insalata", 80, "insalata|lattuga|rucola|valeriana|insalata verde|insalata mista", [18, 1.4, 2.5, 1.5, 1.8, 0.2, 0, 0.05, 15], { k: 270, mg: 18, vc: 14 }],
  ["Verdure miste", 200, "verdure|verdura|contorno|verdure grigliate|verdure al forno|zucchine|zucchina|melanzane|melanzana|fagiolini|asparagi|minestrone|finocchio|finocchi", [35, 1.8, 5, 3, 2.6, 0.5, 0.1, 0.15, 25], { k: 260, mg: 20, vc: 16 }],
  ["Broccoli", 200, "broccoli|broccolo|cavolfiore|cavolo|cavoletti|verza|cime di rapa", [33, 3, 4, 1.7, 3, 0.4, 0.1, 0.1, 15], { k: 320, mg: 22, zn: 0.4, vc: 70, se: 3 }],
  ["Spinaci", 200, "spinaci|bietole|bietola|cicoria|cavolo nero|kale", [25, 3, 1.8, 0.4, 2.3, 0.4, 0.1, 0.2, 15], { k: 500, mg: 75, zn: 0.6, vc: 25, io: 5 }],
  ["Pomodori", 150, "pomodori|pomodoro|pomodorini|passata|sugo di pomodoro|salsa di pomodoro|sugo|al pomodoro", [22, 1, 3.8, 3.2, 1.3, 0.2, 0, 0.1, 20], { k: 250, mg: 11, vc: 18 }],
  ["Carote", 100, "carote|carota|zucca", [38, 0.9, 7.8, 5, 2.8, 0.2, 0, 0.17, 39], { k: 320, mg: 12, vc: 6 }],
  ["Peperoni", 150, "peperoni|peperone", [28, 1, 5, 4, 2, 0.3, 0, 0.01, 15], { k: 200, mg: 12, vc: 130 }],
  ["Funghi", 150, "funghi|champignon|porcini", [25, 3, 2, 1.5, 2.2, 0.3, 0.1, 0.02, 15], { k: 320, mg: 10, zn: 0.6, vd: 0.4, se: 10 }],
  ["Avocado", 100, "avocado|guacamole", [165, 2, 1.8, 0.6, 6.7, 15.5, 2.3, 0.02, 10], { k: 485, mg: 29, zn: 0.6, vc: 10 }],
  ["Olive", 30, "olive", [170, 1, 3, 0.5, 3.2, 17, 2.3, 3, 15], { k: 30, mg: 8 }],
  ["Mais", 80, "mais", [98, 3, 18, 4, 2.4, 1.4, 0.2, 0.5, 55], { k: 210, mg: 26 }],

  // Frutta
  ["Banana", 120, "banana|banane", [89, 1.1, 20.5, 13, 2.6, 0.3, 0.1, 0, 51], { k: 360, mg: 27, vc: 9 }],
  ["Mela", 180, "mela|mele|pera|pere", [54, 0.3, 12, 10.5, 2.4, 0.2, 0, 0, 36], { k: 110, mg: 5, vc: 5 }],
  ["Arancia", 180, "arancia|arance|mandarino|mandarini|clementine|pompelmo", [45, 0.9, 9, 9, 2.3, 0.1, 0, 0, 43], { k: 180, mg: 10, vc: 53 }],
  ["Frutti di bosco", 125, "frutti di bosco|mirtilli|mirtillo|lamponi|more|fragole|fragola", [45, 0.9, 8, 6.5, 3.2, 0.4, 0, 0, 30], { k: 140, mg: 13, vc: 35 }],
  ["Kiwi", 100, "kiwi", [58, 1.1, 11.5, 9, 3, 0.5, 0, 0, 50], { k: 310, mg: 17, vc: 90, pezzo: 75 }],
  ["Uva", 150, "uva|fichi|ciliegie|ananas|mango|melone|anguria|pesca|pesche|albicocche|frutta", [60, 0.7, 14, 13, 1.3, 0.2, 0, 0, 55], { k: 190, mg: 9, vc: 15 }],
  ["Datteri", 30, "datteri|dattero|uvetta|frutta disidratata", [285, 2.2, 68, 63, 7.5, 0.3, 0, 0, 55], { fs: 0.3, k: 650, mg: 50, pezzo: 10 }],

  // Frutta secca e grassi
  ["Noci", 30, "noci|noce", [680, 15, 7, 2.6, 6.5, 65, 6.3, 0, 15], { k: 440, mg: 158, zn: 3.1, se: 5 }],
  ["Mandorle", 30, "mandorle|mandorla|nocciole|pistacchi|anacardi|frutta secca|noccioline|arachidi", [605, 21, 11, 5, 11, 51, 5, 0.05, 15], { k: 700, mg: 250, zn: 3.2, se: 4 }],
  ["Noci del Brasile", 10, "noci del brasile|noce del brasile|noci brasiliane", [660, 14, 5, 2.3, 7.5, 66, 16, 0, 15], { k: 660, mg: 376, zn: 4, se: 1900, pezzo: 5 }],
  ["Semi", 15, "semi|semi di chia|semi di lino|semi di zucca|semi di girasole", [540, 24, 9, 1.3, 14, 44, 6, 0.03, 15], { k: 720, mg: 390, zn: 6, se: 25 }],
  ["Burro di arachidi", 25, "burro di arachidi|burro d'arachidi|peanut butter|crema di mandorle", [610, 25, 13, 6, 7, 50, 9, 0.6, 15], { fs: 0.4, k: 650, mg: 170, zn: 2.7, upf: 0.3 }],
  ["Olio d'oliva", 10, "olio|olio d'oliva|olio di oliva|olio evo|evo", [884, 0, 0, 0, 0, 100, 14.5, 0, 0]],
  ["Burro", 10, "burro", [745, 0.8, 0.7, 0.7, 0, 83, 52, 0.03, 0], { vd: 1.5, dp: 0.8 }],
  ["Maionese", 20, "maionese|salsa burger|salsa rosa|salsa yogurt", [690, 1, 2, 1.5, 0, 75, 7, 1.3, 30], { fs: 1, upf: 1 }],
  ["Ketchup", 20, "ketchup|salsa bbq|salsa barbecue", [110, 1.2, 26, 23, 0.6, 0.1, 0, 2.2, 55], { fs: 0.85, k: 280, upf: 1 }],
  ["Pesto", 40, "pesto|pesto alla genovese", [480, 5, 5, 2, 2, 48, 8.5, 2.5, 25], { k: 200, mg: 50, zn: 1, dp: 3.5, upf: 0.5 }],
  ["Salsa di soia", 15, "salsa di soia|soy sauce", [60, 8, 6, 1.5, 0.8, 0.1, 0, 14.5, 30], { k: 400, mg: 45, upf: 0.5 }],
  ["Sale", 1, "sale|sale da cucina|sale iodato", [0, 0, 0, 0, 0, 0, 0, 100, 0], { io: 1500 }],

  // Dolci e colazione
  ["Cornetto", 65, "cornetto|brioche|croissant|cornetto alla nutella|cornetto alla crema|pain au chocolat", [410, 7.5, 47, 14, 2, 21, 11, 0.8, 67], { fs: 0.9, k: 120, mg: 18, dp: 1.5, upf: 0.8 }],
  ["Biscotti", 40, "biscotti|biscotto|frollini|oreo|gocciole", [480, 6.5, 67, 24, 2.8, 20, 8.5, 0.7, 65], { fs: 1, k: 150, mg: 25, upf: 1, pezzo: 9 }],
  ["Fette biscottate", 30, "fette biscottate|fetta biscottata", [405, 11, 78, 7, 4, 5.5, 1.3, 1.1, 70], { fs: 0.9, k: 170, mg: 30, upf: 0.9, pezzo: 9 }],
  ["Nutella", 20, "nutella|crema di nocciole|crema spalmabile", [539, 6.3, 57, 56, 3.4, 31, 10.6, 0.1, 33], { fs: 0.95, k: 410, mg: 64, dp: 2.5, upf: 1 }],
  ["Marmellata", 20, "marmellata|confettura", [250, 0.5, 60, 58, 1.2, 0.1, 0, 0.05, 55], { fs: 0.9, k: 80, upf: 0.4 }],
  ["Miele", 15, "miele|sciroppo d'acero|sciroppo", [310, 0.4, 80, 80, 0, 0, 0, 0.01, 60], { fs: 1 }],
  ["Zucchero", 5, "zucchero", [400, 0, 100, 100, 0, 0, 0, 0, 65], { fs: 1 }],
  ["Cioccolato fondente", 20, "cioccolato fondente|fondente|cacao amaro|cacao", [570, 8, 36, 24, 11, 41, 24, 0.03, 23], { fs: 1, k: 700, mg: 220, zn: 3.2, caf: 70 }],
  ["Cioccolato al latte", 30, "cioccolato|cioccolata|cioccolato al latte|cioccolatini|kinder|snickers|barretta di cioccolato", [540, 7.5, 57, 55, 2, 31, 18.5, 0.25, 45], { fs: 0.9, k: 380, mg: 60, dp: 5, caf: 20, upf: 1 }],
  ["Torta", 110, "torta|crostata|ciambellone|muffin|pancake|pancakes|plumcake|donut|ciambella|waffle|panettone|pandoro|colomba", [390, 5.5, 50, 28, 1.5, 18, 8, 0.6, 65], { fs: 0.95, k: 130, mg: 18, dp: 1.5, upf: 0.7 }],
  ["Tiramisù", 130, "tiramisu|profiteroles|cheesecake|cannolo|cannoli|panna cotta", [310, 6, 29, 21, 0.6, 18.5, 11, 0.25, 55], { fs: 0.9, k: 140, mg: 16, dp: 3.5, caf: 12, upf: 0.3 }],
  ["Caramelle", 30, "caramelle|caramelle gommose|haribo|marshmallow", [345, 5, 78, 50, 0, 0.2, 0, 0.1, 75], { fs: 1, upf: 1 }],
  ["Barretta proteica", 55, "barretta proteica|barretta|protein bar", [360, 33, 34, 5, 8, 12, 6, 0.6, 35], { fs: 0.8, k: 250, mg: 60, zn: 1.5, dp: 25, upf: 1 }],

  // Bevande
  ["Caffè", 30, "caffe|espresso|caffe espresso|moka|caffe amaro", [2, 0.1, 0, 0, 0, 0, 0, 0, 0], { k: 115, mg: 80, caf: 215 }],
  ["Caffè americano", 240, "caffe americano|caffe filtro|caffe lungo", [2, 0.1, 0, 0, 0, 0, 0, 0, 0], { k: 50, mg: 3, caf: 40 }],
  ["Cappuccino", 170, "cappuccino|caffellatte|caffe latte|latte macchiato|flat white", [45, 2.8, 4, 4, 0, 2.2, 1.4, 0.08, 31], { k: 150, mg: 14, zn: 0.3, io: 12, dp: 2.8, caf: 38 }],
  ["Decaffeinato", 30, "decaffeinato|deca|orzo in tazza|tisana|camomilla", [2, 0.1, 0, 0, 0, 0, 0, 0, 0], { k: 80, caf: 5 }],
  ["Tè", 220, "te|te verde|te nero|matcha", [1, 0, 0, 0, 0, 0, 0, 0, 0], { k: 20, caf: 16 }],
  ["Tè freddo", 330, "te freddo|the freddo|estathe", [35, 0, 8.5, 8.5, 0, 0, 0, 0.01, 63], { fs: 1, caf: 6, upf: 1 }],
  ["Energy drink", 250, "energy drink|red bull|redbull|monster", [45, 0.2, 11, 11, 0, 0, 0, 0.15, 68], { fs: 1, caf: 32, upf: 1 }],
  ["Cola", 330, "cola|coca cola|coca-cola|coca|pepsi|fanta|sprite|bibita|aranciata|bibita gassata", [42, 0, 10.6, 10.6, 0, 0, 0, 0.01, 63], { fs: 1, caf: 8, upf: 1 }],
  ["Cola zero", 330, "coca zero|cola zero|coca cola zero|pepsi max|bibita zero", [0.3, 0, 0, 0, 0, 0, 0, 0.03, 0], { caf: 9, upf: 1 }],
  ["Succo di frutta", 200, "succo|succo di frutta|succo d'arancia|spremuta|centrifuga|smoothie", [46, 0.4, 10.8, 10, 0.3, 0.1, 0, 0.01, 52], { fs: 1, k: 150, mg: 9, vc: 25, upf: 0.3 }],
  ["Vino", 125, "vino|vino rosso|vino bianco|prosecco|calice di vino|spumante|champagne", [83, 0.1, 2.5, 0.6, 0, 0, 0, 0, 30], { k: 110, mg: 10, alc: 9.8 }],
  ["Birra", 330, "birra|birre|pinta", [43, 0.5, 3.5, 0.3, 0, 0, 0, 0.01, 70], { k: 30, mg: 6, alc: 3.9 }],
  ["Cocktail", 200, "cocktail|spritz|gin tonic|negroni|mojito|drink|long drink|moscow mule", [115, 0, 9.5, 9, 0, 0, 0, 0.01, 60], { fs: 1, k: 20, vc: 2, alc: 9 }],
  ["Superalcolico", 40, "vodka|whisky|whiskey|rum|gin|grappa|amaro|limoncello|shot|shottino|tequila", [235, 0, 2, 2, 0, 0, 0, 0, 40], { fs: 1, alc: 32 }],
  ["Acqua", 250, "acqua|acqua minerale", [0, 0, 0, 0, 0, 0, 0, 0.01, 0], { mg: 2 }],

  // Piatti composti (peso del piatto pronto)
  ["Pasta alla carbonara", 300, "carbonara|spaghetti alla carbonara|pasta alla carbonara|rigatoni alla carbonara", [225, 9.5, 23, 0.9, 1, 10.5, 4, 1, 50], { k: 95, mg: 20, zn: 1.2, vd: 0.4, io: 10, se: 20, dp: 2, upf: 0.1 }],
  ["Pasta all'amatriciana", 300, "amatriciana|pasta all'amatriciana|gricia|cacio e pepe", [190, 7, 25, 2, 1.5, 7, 2.8, 1, 50], { k: 130, mg: 20, zn: 1, se: 16, dp: 2, upf: 0.1 }],
  ["Pasta al pomodoro", 300, "pasta al pomodoro|spaghetti al pomodoro|pasta al sugo|penne all'arrabbiata", [135, 4.5, 24, 2.5, 1.8, 2.5, 0.5, 0.6, 48], { k: 150, mg: 19, zn: 0.5, vc: 5, se: 14 }],
  ["Pasta al ragù", 320, "pasta al ragu|ragu|bolognese|tagliatelle al ragu|spaghetti alla bolognese", [160, 8, 21, 2, 1.6, 5, 1.7, 0.7, 48], { k: 200, mg: 21, zn: 1.4, se: 16 }],
  ["Lasagne", 300, "lasagne|lasagna|pasta al forno|cannelloni|parmigiana|parmigiana di melanzane", [165, 8.5, 14, 2.8, 1.2, 8.5, 4, 1, 47], { k: 190, mg: 19, zn: 1.4, io: 10, se: 11, dp: 3.5, upf: 0.1 }],
  ["Risotto", 320, "risotto|risotto ai funghi|risotto alla milanese|risotto allo zafferano", [150, 3.5, 23, 0.6, 0.6, 4.8, 2.7, 0.9, 65], { k: 70, mg: 11, zn: 0.6, io: 5, se: 5, dp: 1.2 }],
  ["Pizza margherita", 350, "pizza|pizza margherita|margherita|trancio di pizza", [250, 10, 33, 3, 2.2, 8.5, 4, 1.4, 66], { k: 170, mg: 20, zn: 1.3, vc: 3, io: 10, se: 18, dp: 5 }],
  ["Pizza con salumi", 380, "pizza diavola|pizza al salame|pizza salame|pizza capricciosa|pizza wurstel|pizza quattro formaggi|pizza prosciutto", [270, 12, 30, 2.6, 2, 11.5, 5, 1.9, 65], { k: 190, mg: 21, zn: 1.7, io: 10, se: 18, dp: 5, upf: 0.3 }],
  ["Panino con hamburger", 230, "hamburger|cheeseburger|burger|big mac|panino con hamburger|smash burger|mcdonald|mcdonald's|mc donald|burger king", [260, 13.5, 21, 4.5, 1.4, 13.5, 5, 1.2, 62], { fs: 0.8, k: 200, mg: 20, zn: 2.4, se: 16, io: 8, dp: 2.5, upf: 0.85 }],
  ["Kebab", 350, "kebab|kebap|panino kebab|piadina kebab|doner", [215, 12, 20, 2.5, 1.5, 9.5, 3, 1.4, 62], { fs: 0.3, k: 220, mg: 22, zn: 1.8, se: 14, vc: 4, upf: 0.7 }],
  ["Panino farcito", 200, "tramezzino|sandwich|club sandwich|panino al prosciutto|panino con prosciutto|panino con salame", [255, 12, 30, 2.5, 2, 9.5, 3.5, 1.9, 68], { k: 180, mg: 20, zn: 1.3, se: 16, dp: 2, upf: 0.6 }],
  ["Sushi", 280, "sushi|nigiri|uramaki|hosomaki|maki|temaki|sashimi e riso", [155, 6.5, 26, 4, 0.8, 2.6, 0.5, 1.1, 60], { fs: 0.8, k: 120, mg: 15, zn: 0.4, o3: 0.35, vd: 1.5, io: 60, se: 13 }],
  ["Sashimi", 150, "sashimi|tartare di salmone|tartare di tonno|carpaccio di pesce", [155, 22, 0.2, 0, 0, 7, 1.4, 0.2, 0], { k: 400, mg: 32, zn: 0.5, o3: 1.2, vd: 7, io: 15, se: 45 }],
  ["Poke", 420, "poke|poke bowl|poke salmone", [150, 7, 19, 3, 1.8, 5, 0.9, 0.7, 60], { fs: 0.4, k: 230, mg: 25, zn: 0.5, o3: 0.35, vd: 2, vc: 8, io: 10, se: 13 }],
  ["Ramen", 550, "ramen|noodles in brodo|udon", [90, 4.8, 11, 1, 0.7, 3, 1, 1.1, 52], { k: 90, mg: 10, zn: 0.5, io: 15, se: 8, upf: 0.4 }],
  ["Noodles istantanei", 350, "noodles istantanei|noodles|instant noodles|cup noodles|riso alla cantonese|cinese", [115, 2.8, 15.5, 0.7, 0.8, 4.6, 2.1, 1.1, 56], { k: 60, mg: 9, zn: 0.3, upf: 0.9 }],
  ["Insalatona proteica", 350, "insalatona|caesar salad|insalata di pollo|insalata greca|caprese", [115, 8, 4, 2, 1.6, 7.5, 2.5, 0.7, 25], { k: 230, mg: 20, zn: 0.8, vc: 10, io: 6, se: 8, dp: 2.5 }],
  ["Fast food menu", 700, "menu fast food|menu mcdonald|menu big mac|menu burger king|fast food|kfc", [165, 5.6, 21, 6.2, 1.2, 6.7, 2, 0.6, 66], { fs: 0.95, k: 180, mg: 15, zn: 0.9, se: 7, vc: 2, dp: 0.8, caf: 4, upf: 0.95 }],
];

export function normalizza(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export const FOODS: Food[] = ROWS.map(([nome, porzione, alias, b, x = {}]) => ({
  nome,
  porzione,
  pezzo: x.pezzo ?? porzione,
  alias: alias.split("|").map(normalizza),
  per100: {
    ...EMPTY,
    kcal: b[0], protein: b[1], carbs: b[2], sugar: b[3], fiber: b[4], fat: b[5], satFat: b[6],
    salt: b[7], gi: b[8],
    freeSugar: b[3] * (x.fs ?? 0),
    potassium: x.k ?? 0, magnesium: x.mg ?? 0, zinc: x.zn ?? 0, omega3: x.o3 ?? 0,
    vitaminD: x.vd ?? 0, vitaminC: x.vc ?? 0, iodine: x.io ?? 0, selenium: x.se ?? 0,
    dairyProtein: x.dp ?? 0, caffeine: x.caf ?? 0, alcohol: x.alc ?? 0, upf: x.upf ?? 0,
  },
}));

export type Voce = { nome: string; grammi: number };

/** Somma gli alimenti: IG pesato sui carboidrati, ultra-processato pesato sulle calorie. */
export function somma(voci: { food: Food; grammi: number }[]): Nutrients {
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
  return sanitize(tot);
}

const ALIAS: { alias: string; food: Food }[] = FOODS.flatMap((food) =>
  food.alias.map((alias) => ({ alias, food })),
).sort((a, b) => b.alias.length - a.alias.length);

const NUMERI: Record<string, number> = {
  un: 1, uno: 1, una: 1, "un'": 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, mezzo: 0.5,
  mezza: 0.5, doppio: 2, doppia: 2,
};
const NUM = String.raw`\d+(?:[.,]\d+)?`;
const PAROLE = Object.keys(NUMERI).join("|");
const PESO = String.raw`(kg|grammi|grammo|gr|g|litri|litro|ml|cl|l)`;
const MISURA = String.raw`(cucchiaini|cucchiaino|cucchiai|cucchiaio|fette|fetta|bicchieri|bicchiere|tazze|tazza|porzioni|porzione|piatti|piatto|pezzi|pezzo|pizzico|calici|calice|lattine|lattina|scatolette|scatoletta|manciata)`;

const PRIMA_PESO = new RegExp(String.raw`(${NUM})\s*${PESO}\s*(?:di |d'|del |della )?$`);
const PRIMA_CONTA = new RegExp(
  String.raw`(?:^|[\s,+(])(${NUM}|${PAROLE})?\s*(?:x\s*)?(?:${MISURA})?\s*(?:di |d')?$`,
);
const DOPO_PESO = new RegExp(String.raw`^[\s:(-]*(${NUM})\s*${PESO}\b`);

// Primi già conditi. Chi scrive "carbonara 100 g" intende la pasta a crudo, che nel
// piatto finito pesa circa tre volte tanto.
const PRIMI = new Set(["Pasta alla carbonara", "Pasta all'amatriciana", "Pasta al pomodoro", "Pasta al ragù", "Risotto"]);
const BASI = new Set(["Pasta", "Pasta integrale", "Riso bianco", "Riso basmati", "Riso integrale", "Gnocchi"]);
const RESA = 3.2;
const MAX_CRUDO = 150;
/** "penne [100 g] al" ragù */
const BASE_POI_PRIMO = new RegExp(String.raw`^\s*(?:(${NUM})\s*${PESO}\s*)?(?:al |alla |all'|allo |ai |con (?:il |la )?)?$`);
/** carbonara "[100 g] di" pasta */
const PRIMO_POI_BASE = new RegExp(String.raw`^[\s:(-]*(?:con )?(?:(${NUM})\s*${PESO}\s*)?(?:di )?$`);

const inNumero = (s: string) => NUMERI[s] ?? Number(s.replace(",", "."));

function inGrammi(n: number, unita: string): number {
  if (unita === "kg" || unita === "l" || unita.startsWith("litr")) return n * 1000;
  if (unita === "cl") return n * 10;
  return n;
}

function pesoMisura(misura: string | undefined, food: Food): number {
  if (!misura) return food.pezzo;
  if (misura.startsWith("cucchiain")) return 5;
  if (misura.startsWith("cucchiai")) return food.nome === "Olio d'oliva" ? 10 : 15;
  if (misura === "pizzico") return 0.4;
  if (misura === "manciata") return 25;
  if (misura.startsWith("fett")) return food.nome.startsWith("Pane") ? 35 : food.pezzo;
  if (misura.startsWith("pezz")) return food.pezzo;
  return food.porzione;
}

/**
 * Lettura senza AI: riconosce gli alimenti in archivio e le quantità scritte accanto.
 * "200g di pollo, riso 80 g, 2 uova e un cucchiaio di olio"
 */
export function leggiTesto(testo: string): { voci: Voce[]; nutrienti: Nutrients } | null {
  const t = normalizza(testo).slice(0, 1200);
  const preso = new Array<boolean>(t.length).fill(false);
  const trovati: { food: Food; start: number; end: number; crudo?: number }[] = [];

  for (const { alias, food } of ALIAS) {
    let da = 0;
    for (;;) {
      const i = t.indexOf(alias, da);
      if (i < 0) break;
      const fine = i + alias.length;
      da = i + 1;
      const libero = !preso[i] && !preso[fine - 1];
      const inizioOk = i === 0 || !/[a-z0-9]/.test(t[i - 1]);
      const fineOk = fine === t.length || !/[a-z0-9]/.test(t[fine]);
      if (libero && inizioOk && fineOk) {
        preso.fill(true, i, fine);
        trovati.push({ food, start: i, end: fine });
      }
    }
  }
  if (trovati.length === 0) return null;
  trovati.sort((a, b) => a.start - b.start);

  // "Penne al ragù" e "carbonara 100 g di pasta" sono un piatto solo, non due.
  for (let i = 0; i + 1 < trovati.length; ) {
    const [a, b] = [trovati[i], trovati[i + 1]];
    const tra = t.slice(a.end, b.start);
    const m =
      BASI.has(a.food.nome) && PRIMI.has(b.food.nome)
        ? tra.match(BASE_POI_PRIMO)
        : BASI.has(b.food.nome) && (PRIMI.has(a.food.nome) || a.food === b.food)
          ? tra.match(PRIMO_POI_BASE)
          : null;
    if (!m) {
      i++;
      continue;
    }
    const food = PRIMI.has(b.food.nome) ? b.food : a.food;
    const crudo = m[1] ? inGrammi(inNumero(m[1]), m[2]) : a.crudo;
    trovati.splice(i, 2, { food, start: a.start, end: b.end, crudo });
  }

  let confine = 0;
  const voci = trovati.map(({ food, start, end, crudo }, i) => {
    const prima = t.slice(confine, start);
    const dopo = t.slice(end, trovati[i + 1]?.start ?? t.length);
    confine = end;

    let grammi: number;
    const primo = PRIMI.has(food.nome);
    const pp = prima.match(PRIMA_PESO);
    const dp = dopo.match(DOPO_PESO);
    if (crudo !== undefined) {
      grammi = primo ? crudo * RESA : crudo;
    } else if (pp) {
      grammi = inGrammi(inNumero(pp[1]), pp[2]);
    } else if (dp) {
      grammi = inGrammi(inNumero(dp[1]), dp[2]);
      confine = end + dp[0].length;
    } else {
      const c = prima.match(PRIMA_CONTA);
      const contato = c?.[1] !== undefined || c?.[2] !== undefined;
      grammi = contato ? (c?.[1] ? inNumero(c[1]) : 1) * pesoMisura(c?.[2], food) : food.porzione;
    }
    if (primo && crudo === undefined && (pp || dp) && grammi < MAX_CRUDO) grammi *= RESA;
    return { food, grammi: Math.min(Math.max(grammi, 0), 3000) };
  });

  return {
    voci: voci.map((v) => ({ nome: v.food.nome, grammi: Math.round(v.grammi * 10) / 10 })),
    nutrienti: somma(voci),
  };
}
