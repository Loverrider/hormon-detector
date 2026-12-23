/**
 * node scripts/prodotti.mjs prodotti.jsonl
 *
 * Pulisce l'estratto di Open Food Facts e scrive data/prodotti.json. Tiene un prodotto solo se ha un
 * nome italiano e un'etichetta che torna. L'etichetta non dice potassio, zinco, indice glicemico e
 * simili: per quelli segna il cibo dell'archivio più vicino, fra quelli della stessa famiglia.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { FOODS, leggiTesto, normalizza } = await vite.ssrLoadModule("/lib/foods.ts");
await vite.close();

/** Famiglie di Open Food Facts → categorie o nomi dell'archivio. Vince la prima che combacia. */
const FAMIGLIE = [
  // Sale, spezie e dolcificanti: bastano quelli dell'archivio, e le etichette sono spesso sbagliate.
  [/en:(salts|spices|herbs|aromatic|culinary-plants|sweeteners|sugar-substitutes|dried-herbs)/, null],
  [/baby-|pet-food|dietary-supplement|food-additives|chewing-gum/, null],
  [/alcohol-free-beer|non-alcoholic-beer/, ["Birra analcolica"]],
  [/en:(beers|craft-beers)/, ["Birra", "Birra doppio malto"]],
  [/en:(wines|red-wines|white-wines|sparkling-wines)/, ["Vino", "Prosecco", "Spumante dolce"]],
  [/en:alcoholic-beverages/, ["alcolici"]],
  [/plant-based-milk|milk-substitutes|soy-based-drinks|oat-based-drinks|cereal-based-drinks|nut-based-drinks/, ["Bevanda vegetale"]],
  [/sports-drinks|isotonic|electrolyte/, ["Bibita isotonica"]],
  [/energy-drinks/, ["Energy drink", "Energy drink zero"]],
  [/colas/, ["Cola", "Cola zero"]],
  [/iced-teas|en:tea-based-beverages/, ["Tè freddo", "Tè alla pesca"]],
  [/en:waters/, ["Acqua"]],
  [/en:(fruit-juices|juices-and-nectars|fruit-nectars|squeezed-juices)/, ["Succo di frutta", "Spremuta d'arancia", "Succo di pomodoro"]],
  [/en:(carbonated-drinks|sodas|sweetened-beverages|lemonades)/, ["Acqua tonica", "Tè freddo", "Succo di frutta"]],
  [/en:coffees|capsules/, null],
  [/en:kefir/, ["Kefir"]],
  [/dairy-drinks|flavoured-milks/, ["Yogurt da bere", "Cioccolata calda", "Latte macchiato"]],
  [/cocoa-and-hazelnuts-spreads|chocolate-spreads|hazelnut-spreads/, ["Nutella", "Crema al cioccolato"]],
  [/peanut-butters|nut-butters/, ["Burro di arachidi"]],
  [/jams|marmalades|fruit-preserves/, ["Marmellata"]],
  [/en:honeys/, ["Miele"]],
  [/plant-based-yogurt|soy-yogurt|vegetable-based-yogurts|non-dairy-yogurts/, ["Yogurt di soia"]],
  [/en:(yogurts|fermented-milk-products|skyrs|greek-style-yogurts)(?!.*en:cheeses)/, ["Yogurt greco", "Yogurt bianco", "Yogurt alla frutta", "Yogurt greco magro", "Yogurt greco alla frutta", "Yogurt da bere"]],
  [/en:cheeses/, ["formaggi"]],
  [/en:(dairy-desserts|desserts)/, ["Budino al cioccolato", "Panna cotta", "Crème caramel", "Tiramisù", "Yogurt greco alla frutta"]],
  [/en:(milks|creams)/, ["Latte intero", "Latte scremato", "Latte di capra", "Panna", "Latte in polvere", "Latte condensato"]],
  [/en:(butters|margarines|vegetable-oils|olive-oils|fats)/, ["grassi"]],
  [/en:(ice-creams-and-sorbets|ice-creams|frozen-desserts)/, ["Gelato", "Sorbetto", "Ghiacciolo", "Semifreddo"]],
  [/dark-chocolates/, ["Cioccolato fondente"]],
  [/protein-bars/, ["Barretta proteica"]],
  [/cereal-bars|energy-bars/, ["Barretta ai cereali", "Barretta proteica", "Barretta al cioccolato"]],
  [/en:(chocolates|chocolate-candies|chocolate-bars|candy-chocolate-bars|bonbons|cocoa-and-its-products)/, ["Cioccolato fondente", "Cioccolato al latte", "Cioccolato bianco", "Cioccolatini", "Barretta al cioccolato"]],
  [/en:(candies|confectioneries)/, ["Caramelle", "Cioccolatini", "Torrone"]],
  [/breakfast-cereals|mueslis|cereal-flakes|rolled/, ["Cornflakes", "Granola", "Avena", "Crusca", "Riso soffiato"]],
  [/rusks/, ["Fette biscottate"]],
  [/en:crackers|crackers-appetizers|salty-crackers|breadsticks|crispbreads|grissini|puffed-(rice|corn|cereal)-cakes|crisp-breads/, ["Cracker", "Grissini", "Taralli", "Gallette di riso", "Gallette di mais", "Pane di segale"]],
  [/en:(biscuits|cookies|dry-biscuits|biscuits-and-crackers)/, ["Biscotti", "Wafer", "Cookies", "Savoiardi", "Cantucci"]],
  [/en:(cakes|pastries|viennoiseries|sweet-pies|croissants|biscuits-and-cakes)/, ["Merendina", "Cornetto", "Torta", "Muffin", "Biscotti", "Crostata", "Panettone", "Pandoro", "Brownie"]],
  [/potato-crisps|crisps|puffed-salty|corn-chips/, ["Patatine in busta", "Popcorn"]],
  [/en:breads|flatbreads|en:wraps|tortillas/, ["Pane bianco", "Pane integrale", "Pancarré", "Piadina", "Pane ai cereali", "Pane di segale", "Pane arabo", "Pane senza glutine"]],
  [/en:pizzas/, ["pizza"]],
  [/stuffed-pasta|ravioli|tortellini/, ["Tortellini", "Ravioli"]],
  [/gnocchi/, ["Gnocchi"]],
  [/legume-pasta|pastas-from-legumes|lentil-pasta/, ["Pasta di legumi"]],
  [/en:pastas/, ["Pasta", "Pasta integrale", "Pasta all'uovo", "Pasta senza glutine", "Pasta di farro", "Pasta di legumi"]],
  [/en:rices/, ["Riso bianco", "Riso integrale", "Riso basmati"]],
  [/en:flours|cereal-grains|en:cereals-and-their-products/, ["cereali"]],
  [/meat-analogues|meat-alternatives|tofu|tempeh|falafel/, ["Tofu", "Seitan", "Tempeh", "Burger vegetale", "Falafel", "Soia disidratata"]],
  [/hummus/, ["Hummus"]],
  [/en:(legumes|pulses|canned-legumes)/, ["Ceci", "Lenticchie", "Fagioli", "Piselli", "Edamame", "Lupini", "Fave"]],
  [/tunas/, ["Tonno in scatola", "Tonno fresco"]],
  [/en:(seafood|fishes|fatty-fishes)/, ["pesce"]],
  [/en:(prepared-meats|hams|sausages|cured-sausages|salamis|white-hams|dry-cured-hams)/, ["salumi"]],
  [/en:(meats|poultries|chickens|beef|pork|meats-and-their-products)/, ["carne"]],
  [/en:eggs/, ["Uova", "Albumi", "Tuorlo"]],
  [/pestos/, ["Pesto"]],
  [/tomato-sauces|passata|canned-tomatoes|tomato-paste|tomatoes-and-their-products/, ["Pomodori", "Succo di pomodoro", "Pomodori secchi"]],
  [/en:(sauces|condiments|dressings|vinegars|broths|bouillon)/, ["salse"]],
  [/en:soups/, ["minestre"]],
  [/en:(meals|microwave-meals|prepared-salads)/, ["primi", "secondi", "minestre", "etnico", "contorni"]],
  [/pickled|vegetables-in|olives/, ["Sottaceti", "Verdure sott'olio", "Olive"]],
  [/en:(nuts|nuts-and-their-products|shelled-nuts|roasted-nuts|mixed-nuts|flax-seeds|chia-seeds|sunflower-seeds|pumpkin-seeds|sesame-seeds)/, ["secca"]],
  [/dried-fruits/, ["Datteri", "Prugne secche", "Uvetta"]],
  [/fruit-purees|applesauces|compotes/, ["Purea di frutta"]],
  [/en:(vegetables|frozen-vegetables|vegetables-based-foods|salads)/, ["verdura"]],
  [/en:fruits/, ["frutta"]],
];
for (const n of FAMIGLIE.flatMap(([, x]) => x ?? []))
  if (!FOODS.some((f) => f.nome === n || f.categoria === n)) throw new Error(`"${n}" non è nell'archivio`);
const famiglia = (cat) => {
  const f = FAMIGLIE.find(([re]) => re.test(cat));
  return f?.[1] && FOODS.filter((x) => x.nome !== "Dolcificante" && (f[1].includes(x.nome) || f[1].includes(x.categoria)));
};

/** Alcol e caffeina muovono molto il voto, e sulle etichette ci sono errori: contano solo dove possono esserci. */
const ALCOLICI = /en:(alcoholic-beverages|beers|wines)/;
const CON_CAFFEINA = /colas|energy-drinks|teas|en:tea-based|coffee|chocolate|cocoa/;
const SENZA_CAFFEINA = /(senza|zero) caffeina|decaffeinat|deteinat|caffeine free|cioccolat[oa] bianc|raffaello|gatorade|powerade|energade|magnesio/i;

/** Distanza fra due etichette, pesata su quello che muove il motore. */
const lontano = (a, b) =>
  Math.abs(a.protein - b.protein) / 8 + Math.abs(a.carbs - b.carbs) / 15 + Math.abs(a.sugar - b.sugar) / 10 +
  Math.abs(a.fat - b.fat) / 10 + Math.abs(a.satFat - b.satFat) / 6 + Math.abs(a.fiber - b.fiber) / 6 + Math.abs(a.salt - b.salt) / 1.5;

const SEGNI = { quot: '"', amp: "&", apos: "'", nbsp: " ", lt: "", gt: "", egrave: "è", agrave: "à", ograve: "ò", ugrave: "ù", eacute: "é", rsquo: "'" };
const senzaCodici = (s) => s.replace(/&(#39|[a-z]+);?/gi, (tutto, c) => (c === "#39" ? "'" : (SEGNI[c.toLowerCase()] ?? tutto)));
const minuscole = (s) => (/[a-zà-ü]/.test(s) ? s : s.toLowerCase());
function pulisci(nome) {
  let n = senzaCodici(nome).replace(/[®™©"“”]/g, "").replace(/\s+/g, " ").trim();
  n = n
    .replace(/\s*[-–,(]?\s*(?:\d+\s*[x×]\s*)?\d+(?:[.,]\d+)?\s*(?:g|gr|kg|ml|cl|l|lt|litri|grammi)\b\.?\)?/gi, "")
    .replace(/\s*[-–,(]?\s*x\s?\d+\)?$/i, "")
    .replace(/[\s,;:–-]+$/, "")
    .trim();
  n = minuscole(n);
  return n.charAt(0).toUpperCase() + n.slice(1);
}
const marca = (m) => {
  const b = (m ?? "").split(",")[0].trim();
  if (!b || b.length > 28 || /\b(s\.?p\.?a|s\.?r\.?l|gmbh|sa\/nv|n\.?v|ltd|ag|inc)\b\.?/i.test(b)) return "";
  return b === b.toLowerCase() || (b === b.toUpperCase() && b.length > 4)
    ? b.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, a, x) => a + x.toUpperCase())
    : b;
};

const scarti = {};
const via = (perche) => void (scarti[perche] = (scarti[perche] ?? 0) + 1);
const visti = new Set();
const out = [];

for (const riga of readFileSync(process.argv[2], "utf8").split("\n")) {
  if (!riga) continue;
  const p = JSON.parse(riga);
  const nomi = p.nomi ?? [];
  const italiano = nomi.find((x) => x.lang === "it")?.text ?? (p.lang === "it" || /^8[0-3]\d{11}$/.test(p.code) ? nomi.find((x) => x.lang === "main")?.text : undefined);
  if (!italiano) { via("senza nome italiano"); continue; }
  if (!/^\d{8,14}$/.test(p.code)) { via("codice strano"); continue; }
  const nome = pulisci(italiano);
  if (nome.length < 3 || nome.length > 70 || !/^[\p{Script=Latin}\p{N}\s\p{P}+&°]+$/u.test(nome)) { via("nome inutile"); continue; }

  const v = p.valori ?? {};
  const kcal = v["energy-kcal"] ?? (v["energy-kj"] ?? v.energy ?? NaN) / 4.184;
  const e = { kcal, protein: v.proteins, carbs: v.carbohydrates, sugar: v.sugars, fiber: v.fiber ?? 0, fat: v.fat, satFat: v["saturated-fat"], salt: v.salt };
  if (Object.values(e).some((x) => !Number.isFinite(x) || x < 0)) { via("etichetta incompleta"); continue; }
  const cat = (p.categorie ?? []).join(" ");
  const alcol = v.alcohol > 0 && ALCOLICI.test(cat) ? v.alcohol * 0.789 : 0;
  const attese = 4 * e.protein + 4 * e.carbs + 9 * e.fat + 2 * e.fiber + 7 * alcol;
  if (e.protein + e.carbs + e.fat + e.fiber > 106 || e.sugar > e.carbs + 1 || e.satFat > e.fat + 0.5 || e.salt > 40 || Math.abs(attese - kcal) > Math.max(25, kcal * 0.22)) {
    via("etichetta che non torna");
    continue;
  }

  const simili = famiglia(cat);
  if (!simili) { via("famiglia sconosciuta o esclusa"); continue; }
  // Se il nome contiene un cibo dell'archivio della stessa famiglia, a parità di etichetta vince lui.
  const letti = new Set(leggiTesto(nome)?.voci.map((x) => x.nome));
  const modello = simili.map((f) => ({ f, d: lontano(e, f.per100) - (letti.has(f.nome) ? 1.5 : 0) })).sort((a, b) => a.d - b.d)[0];
  if (modello.d > 6) { via("niente di simile in archivio"); continue; }

  // La marca non si ripete se è già nel nome.
  const scritta = marca(senzaCodici(p.marche ?? ""));
  const m = normalizza(nome).includes(normalizza(scritta)) ? "" : scritta;
  const chiave = normalizza(`${nome} ${m}`).replace(/[^a-z0-9]/g, "");
  if (visti.has(chiave)) { via("doppione"); continue; }
  visti.add(chiave);

  const sq = Number(p.porzione);
  // Una "porzione" molto più grande del solito è la confezione intera.
  const porzione = sq >= 5 && sq !== 100 && sq <= Math.min(500, Math.max(60, modello.f.porzione * 2)) ? Math.round(sq) : Math.min(400, Math.max(5, modello.f.porzione));
  const r1 = (x) => Math.round(x * 10) / 10;
  const upf = p.nova === 4 ? 1 : p.nova ? 0 : modello.f.per100.upf;
  const alcolici = alcol || (ALCOLICI.test(cat) ? modello.f.per100.alcohol : 0);
  const caffeina = SENZA_CAFFEINA.test(nome) || !CON_CAFFEINA.test(cat) ? 0 : v.caffeine > 0 ? v.caffeine * 1000 : modello.f.per100.caffeine;
  out.push([p.code, nome, m, porzione, Math.round(kcal), r1(e.protein), r1(e.carbs), r1(Math.min(e.sugar, e.carbs)), r1(e.fiber), r1(e.fat), r1(Math.min(e.satFat, e.fat)), Math.round(e.salt * 100) / 100, upf, r1(alcolici), Math.round(caffeina), modello.f.nome]);
}

writeFileSync(new URL("../data/prodotti.json", import.meta.url), `[\n${out.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
console.log("tenuti", out.length, "scartati", scarti);
