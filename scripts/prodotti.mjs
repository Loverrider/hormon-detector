/**
 * node scripts/prodotti.mjs prodotti.jsonl
 *
 * Pulisce l'estratto di Open Food Facts e scrive data/prodotti.json. Tiene un prodotto solo se ha un
 * nome italiano, una marca pulita o riconoscibile e un'etichetta che torna. L'etichetta non dice
 * potassio, zinco, indice glicemico e simili: per quelli segna il cibo base dell'archivio più vicino,
 * fra quelli della stessa famiglia (escludendo le versioni casalinghe).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { FOODS, leggiTesto, normalizza } = await vite.ssrLoadModule("/lib/foods.ts");
await vite.close();

const CASALINGO = /\b(casaling[oaie]|fatt[oaie] in casa)\b/i;
const BASE_FOODS = FOODS.filter((x) => x.nome !== "Dolcificante" && !CASALINGO.test(x.nome));

/** Famiglie di Open Food Facts → categorie o nomi dell'archivio base. Vince la prima che combacia. */
const FAMIGLIE = [
  // Sale, spezie, dolcificanti, infanzia, pet e integratori: restano fuori.
  [/en:(salts|spices|herbs|aromatic|culinary-plants|sweeteners|sugar-substitutes|dried-herbs|yeasts|baking-aids|vinegars)/, null],
  [/baby-|pet-food|dietary-supplement|food-additives|chewing-gum|infant-/, null],
  [/alcohol-free-beer|non-alcoholic-beer/, ["Birra analcolica"]],
  [/en:(beers|craft-beers|lagers|ales)/, ["Birra", "Birra doppio malto"]],
  [/en:(wines|red-wines|white-wines|rose-wines|sparkling-wines|prosecco)/, ["Vino", "Prosecco", "Spumante dolce"]],
  [/en:(ciders|aperitifs|liqueurs|spirits|alcoholic-beverages)/, ["alcolici"]],
  [/plant-based-milk|milk-substitutes|soy-based-drinks|oat-based-drinks|cereal-based-drinks|nut-based-drinks|almond-milks|rice-milks|coconut-milks/, ["Bevanda vegetale"]],
  [/sports-drinks|isotonic|electrolyte/, ["Bibita isotonica"]],
  [/energy-drinks/, ["Energy drink", "Energy drink zero"]],
  [/colas/, ["Cola", "Cola zero"]],
  [/iced-teas|en:tea-based-beverages/, ["Tè freddo", "Tè alla pesca", "Tè"]],
  [/iced-coffees|ready-to-drink-coffees|coffee-drinks/, ["Cappuccino", "Latte macchiato", "Caffè americano"]],
  [/en:waters|mineral-waters|spring-waters|sparkling-waters/, ["Acqua"]],
  [/coconut-waters/, ["Acqua di cocco"]],
  [/smoothies|fruit-smoothies/, ["Frullato di frutta", "Succo di frutta"]],
  [/vegetable-juices|tomato-juices/, ["Succo di pomodoro", "Succo di frutta"]],
  [/en:(fruit-juices|juices-and-nectars|fruit-nectars|squeezed-juices)/, ["Succo di frutta", "Spremuta d'arancia", "Succo di pomodoro"]],
  [/non-alcoholic-aperitifs|tonic-waters|bitter|chinotto/, ["Acqua tonica"]],
  [/en:(carbonated-drinks|sodas|sweetened-beverages|lemonades|soft-drinks|flavored-waters)/, ["Acqua tonica", "Cola", "Cola zero", "Tè freddo", "Succo di frutta"]],
  [/en:(coffees|capsules|ground-coffees|instant-coffees|teas|herbal-teas|infusions)/, null],
  [/en:kefir/, ["Kefir"]],
  [/protein-drinks|protein-shakes|milkshakes/, ["Whey", "Yogurt da bere", "Frappè", "Cioccolata calda"]],
  [/dairy-drinks|flavoured-milks|chocolate-milks/, ["Yogurt da bere", "Cioccolata calda", "Latte macchiato"]],
  [/cocoa-and-hazelnuts-spreads|chocolate-spreads|hazelnut-spreads/, ["Nutella", "Crema al cioccolato"]],
  [/peanut-butters|nut-butters|almond-butters|pistachio-spreads/, ["Burro di arachidi", "Crema al cioccolato"]],
  [/jams|marmalades|fruit-preserves|fruit-spreads/, ["Marmellata", "Purea di frutta"]],
  [/en:honeys/, ["Miele"]],
  [/plant-based-yogurt|soy-yogurt|vegetable-based-yogurts|non-dairy-yogurts|oat-yogurts|coconut-yogurts/, ["Yogurt di soia"]],
  [/high-protein.*(pudding|dessert|mousse)|protein-pudding|protein-dessert/, ["Yogurt greco alla frutta", "Budino al cioccolato", "Yogurt greco magro"]],
  [/en:(skyrs|greek-style-yogurts|quarks|kvarg|fromages-blancs|yogurts|fermented-milk-products)(?!.*en:cheeses)/, ["Yogurt greco", "Yogurt bianco", "Yogurt alla frutta", "Yogurt greco magro", "Yogurt greco alla frutta", "Yogurt da bere", "Fiocchi di latte"]],
  [/plant-based-cheeses|vegan-cheeses|cheese-substitutes/, ["Formaggio spalmabile", "Formaggio stagionato", "Mozzarella"]],
  [/en:cheeses|cottage-cheeses|ricotta|mozzarella|parmigiano|grana|mascarpone|stracchino|gorgonzola/, ["formaggi"]],
  [/en:(ice-creams-and-sorbets|ice-creams|frozen-desserts|sorbets|popsicles|water-ices)/, ["Gelato", "Sorbetto", "Ghiacciolo", "Semifreddo"]],
  [/en:(dairy-desserts|desserts|puddings|panna-cotta|tiramisu|creme-caramel|mousses)/, ["Budino al cioccolato", "Panna cotta", "Crème caramel", "Tiramisù", "Yogurt greco alla frutta"]],
  [/en:(milks|creams|cooking-creams|whipped-creams|condensed-milks)/, ["Latte intero", "Latte scremato", "Latte di capra", "Panna", "Panna montata", "Latte in polvere", "Latte condensato"]],
  [/en:(butters|margarines|vegetable-oils|olive-oils|fats|cooking-oils)/, ["grassi"]],
  [/cocoa-powders/, ["Cioccolato fondente", "Cioccolata calda"]],
  [/dark-chocolates/, ["Cioccolato fondente"]],
  [/protein-bars/, ["Barretta proteica"]],
  [/cereal-bars|energy-bars|nut-bars|granola-bars/, ["Barretta ai cereali", "Barretta proteica", "Barretta al cioccolato"]],
  [/en:(chocolates|chocolate-candies|chocolate-bars|candy-chocolate-bars|bonbons|cocoa-and-its-products|pralines)/, ["Cioccolato fondente", "Cioccolato al latte", "Cioccolato bianco", "Cioccolatini", "Barretta al cioccolato"]],
  [/en:(candies|confectioneries|gummy|licorice|nougat|torrone)/, ["Caramelle", "Cioccolatini", "Torrone"]],
  [/breakfast-cereals|mueslis|granolas|cereal-flakes|rolled-oats|oat-flakes|porridge/, ["Cornflakes", "Granola", "Avena", "Crusca", "Riso soffiato"]],
  [/rusks|melba-toasts/, ["Fette biscottate"]],
  [/en:crackers|crackers-appetizers|salty-crackers|breadsticks|crispbreads|grissini|taralli|puffed-(rice|corn|cereal)-cakes|crisp-breads|rice-cakes|corn-cakes/, ["Cracker", "Grissini", "Taralli", "Gallette di riso", "Gallette di mais", "Pane di segale", "Pane carasau", "Friselle"]],
  [/en:(biscuits|cookies|dry-biscuits|biscuits-and-crackers|wafers|shortbreads|cantucci|amaretti)/, ["Biscotti", "Wafer", "Cookies", "Savoiardi", "Cantucci"]],
  [/en:(cakes|pastries|viennoiseries|sweet-pies|croissants|brioches|muffins|panettone|pandoro|colomba|biscuits-and-cakes|plum-cakes|tarts|brownies|pancakes|waffles)/, ["Merendina", "Cornetto", "Torta", "Torta al cioccolato", "Torta di mele", "Torta paradiso", "Muffin", "Biscotti", "Crostata", "Panettone", "Pandoro", "Brownie", "Ciambella", "Pancake", "Waffle"]],
  [/tortilla-chips|corn-chips|potato-crisps|crisps|puffed-salty|extruded-snacks|popcorn|salty-snacks|aperitif-snacks/, ["Patatine in busta", "Popcorn", "Taralli", "Cracker", "Grissini"]],
  [/pie-doughs|puff-pastries|shortcrust|pizza-doughs|pastry-doughs|doughs/, ["Pasta sfoglia", "Pasta frolla", "Pasta brisé", "Focaccia", "Piadina", "Pizza marinara"]],
  [/en:pizzas|frozen-pizzas/, ["pizza"]],
  [/sandwiches|panini|tramezzini|burgers|hot-dogs|focaccias|piadinas/, ["panini", "Focaccia", "Piadina"]],
  [/quiches|savoury-pies|rustici|arancini|suppli|panzerotti|calzoni/, ["antipasti"]],
  [/en:breads|flatbreads|en:wraps|tortillas|sliced-breads|bread-rolls|baguettes|ciabatta/, ["Pane bianco", "Pane integrale", "Pancarré", "Piadina", "Focaccia", "Pane ai cereali", "Pane di segale", "Pane di semola", "Pane all'olio", "Pane arabo", "Pane senza glutine"]],
  [/stuffed-pasta|ravioli|tortellini|tortelloni|agnolotti|cappelletti/, ["Tortellini", "Ravioli"]],
  [/gnocchi/, ["Gnocchi", "Gnocchi di zucca"]],
  [/legume-pasta|pastas-from-legumes|lentil-pasta|chickpea-pasta|pea-pasta/, ["Pasta di legumi"]],
  [/gluten-free-pasta|corn-pasta|rice-pasta/, ["Pasta senza glutine"]],
  [/egg-pastas|fresh-pastas/, ["Pasta all'uovo", "Pasta"]],
  [/en:pastas|noodles/, ["Pasta", "Pasta integrale", "Pasta all'uovo", "Pasta senza glutine", "Pasta di farro", "Pasta di legumi", "Noodles istantanei"]],
  [/en:rices|risottos/, ["Riso bianco", "Riso integrale", "Riso basmati", "Riso parboiled", "Riso venere", "Risotto"]],
  [/polenta|couscous|quinoa|bulgur|farro|barley|oats|flours|cereal-grains|en:cereals-and-their-products/, ["cereali"]],
  [/frozen-fries|french-fries|potato-preparations|mashed-potatoes|potato-croquettes/, ["Patatine fritte", "Patate al forno", "Purè di patate", "Crocchette di patate", "Patate"]],
  [/meat-analogues|meat-alternatives|meat-substitutes|plant-based-meats|veggie-burgers|tofu|tempeh|seitan|falafel/, ["Tofu", "Seitan", "Tempeh", "Burger vegetale", "Falafel", "Soia disidratata"]],
  [/hummus/, ["Hummus"]],
  [/en:(legumes|pulses|canned-legumes|beans|chickpeas|lentils|peas|lupins)/, ["Ceci", "Lenticchie", "Fagioli", "Piselli", "Edamame", "Lupini", "Fave"]],
  [/fish-fingers|breaded-fish|fried-fish|surimi/, ["Bastoncini di pesce", "Calamari fritti", "Surimi"]],
  [/tunas/, ["Tonno in scatola", "Tonno fresco"]],
  [/mackerels|sardines|anchovies|smoked-salmon/, ["Sgombro in scatola", "Sgombro", "Sardine", "Acciughe sott'olio", "Salmone affumicato"]],
  [/en:(seafood|fishes|fatty-fishes|shellfish|cephalopods|crustaceans)/, ["pesce"]],
  [/chicken-nuggets|breaded-chicken|cordon-bleu|breaded-meats|cutlets/, ["Pollo fritto", "Cotoletta"]],
  [/en:(prepared-meats|hams|sausages|cured-sausages|salamis|white-hams|dry-cured-hams|prosciutto|bresaola|mortadella|speck|pancetta|bacon|frankfurters|wurstel|cold-cuts)/, ["salumi"]],
  [/en:(meats|poultries|chickens|turkeys|beef|pork|meatballs|hamburgers|meats-and-their-products)/, ["carne", "secondi"]],
  [/en:eggs/, ["Uova", "Albumi", "Tuorlo"]],
  [/pestos/, ["Pesto"]],
  [/guacamoles/, ["Avocado"]],
  [/bolognese|ragu|meat-sauces|pasta-sauces/, ["Pomodori", "Pasta al ragù", "Pesto", "Salsa al formaggio", "Besciamella"]],
  [/tomato-sauces|passata|canned-tomatoes|tomato-paste|sun-dried-tomatoes|tomatoes-and-their-products/, ["Pomodori", "Succo di pomodoro", "Pomodori secchi"]],
  [/mayonnaises|ketchups|mustards|barbecue-sauces|soy-sauces|salad-dressings|en:(sauces|condiments|dressings|broths|bouillon|stocks)/, ["salse"]],
  [/en:(soups|vegetable-soups|veloutes|minestrone)/, ["minestre", "Verdure miste", "Brodo"]],
  [/en:(meals|ready-meals|frozen-meals|microwave-meals|prepared-salads|pasta-dishes|lasagnas|sushi|poke)/, ["primi", "secondi", "minestre", "etnico", "contorni"]],
  [/pickled|vegetables-in|olives|capers|antipasti/, ["Sottaceti", "Verdure sott'olio", "Olive", "Capperi"]],
  [/en:(nuts|nuts-and-their-products|shelled-nuts|roasted-nuts|mixed-nuts|peanuts|almonds|walnuts|hazelnuts|pistachios|cashews|seeds|flax-seeds|chia-seeds|sunflower-seeds|pumpkin-seeds|sesame-seeds)/, ["secca"]],
  [/dried-fruits|raisins|dates|prunes/, ["Datteri", "Prugne secche", "Uvetta"]],
  [/fruit-purees|applesauces|compotes|canned-fruits|fruit-salads/, ["Purea di frutta", "Frutta mista", "frutta"]],
  [/en:(vegetables|frozen-vegetables|vegetables-based-foods|salads|potatoes)/, ["verdura", "tuberi"]],
  [/en:fruits/, ["frutta"]],
];
for (const n of FAMIGLIE.flatMap(([, x]) => x ?? []))
  if (!BASE_FOODS.some((f) => f.nome === n || f.categoria === n)) throw new Error(`"${n}" non è nell'archivio base`);

const famiglia = (cat) => {
  const f = FAMIGLIE.find(([re]) => re.test(cat));
  return f?.[1] && BASE_FOODS.filter((x) => f[1].includes(x.nome) || f[1].includes(x.categoria));
};

/** Alcol e caffeina muovono molto il voto, e sulle etichette ci sono errori: contano solo dove possono esserci. */
const ALCOLICI = /en:(alcoholic-beverages|beers|craft-beers|lagers|ales|wines|ciders|aperitifs|liqueurs|spirits)/;
const SENZA_ALCOL = /\b(acqua|kefir|latte|yogurt|riso|pasta|succo|analcolic[oa]|zero alcol|senza alcol|0[.,]0%)\b/i;
const CON_CAFFEINA = /colas|energy-drinks|iced-teas|en:tea-based|iced-coffees|ready-to-drink-coffees|coffee-drinks|coffee|chocolate|cocoa/;
const SENZA_CAFFEINA = /\b(kefir|riso|succo|tonno|acqua)\b|(senza|zero) caffeina|decaffeinat|deteinat|caffeine free|cioccolat[oa] bianc|raffaello|gatorade|powerade|energade|magnesio/i;

/** Catene e marchi esteri chiaramente fuori dal mercato italiano. */
const CATENE_ESTERE = /\b(carrefour france|auchan france|e\.?\s?leclerc|leclerc|intermarch[eé]|syst[eè]me u|super u|monoprix|franprix|picard|mercadona|hacendado|eroski|alcampo|tesco|sainsbury|asda|waitrose|morrisons|marks\s*&\s*spencer|rewe|edeka|kaufland|migros|denner|coop suisse|coop naturaplan|albert heijn|delhaize|colruyt|biedronka|chronodrive|dia\s+espa[nñ]a|cristaline)\b/i;

/** Caratteri non usati in italiano (greco, cirillico, Europa orientale). */
const ALFABETO_ESTERO = /[\p{Script=Greek}\p{Script=Cyrillic}\p{Script=Arabic}\p{Script=Han}ăâîșțĂÂÎȘȚłŁńŃśŚźŹżŻćĆčČšŠžŽřŘěĚůŮőŐűŰ]/u;

/** Nomi palesemente in lingua straniera (non adattamenti italiani comuni). */
const NON_ITALIANO = /[ßñœ]|\b(chocolat|fromage|jambon|poulet|beurre|yaourt|sans sucres?|sucre|farine|lait entier|lait demi|cr[eè]me fra[iî]che|volaille|saumon fum[eé]|pain de mie|biscuits sabl[eé]s|vollmilch|milchschokolade|vollkorn|zucker|k[aä]se|schinken|h[aä]hnchen|haferflocken|erdbeere|himbeere|apfel|leche|queso|az[uú]car|jam[oó]n|sin az[uú]car|galletas|yogur|wholemeal|skimmed milk|semi-skimmed|sourdough|baked beans|creamy peanut|salted butter|unsalted butter|oat milk|almond milk|soy milk|greek yogurt|greek style|tomato sauce|olive oil|olive-oil|wheat flour|brown rice|white rice|orange juice|apple juice|ice cream|traditional yogurt|goat milk|flavor|flavour|kurczaka|bekonowe|kritsini)\b/i;
/** Controllo più stretto per schede multi-paese senza codice EAN italiano né lingua esplicita `it`. */
const MULTI_PAESE_ESTERO = /\b(the|with|and|from|free|organic|whole|low fat|fat free|unsweetened|sweetened|flavored|flavoured|roasted|salted|sliced|smoked|aux|avec|sans|pour|les|des|une|au|du|sur|et|ou|und|mit|f[uü]r|ohne|aus|von|der|die|das|zum|zur|con leche|de trigo|sin gluten|para|los|las|del|en)\b/i;

/** Private label esclusive dei supermercati italiani → insegna madre (così cercare l'insegna le trova tutte). */
const PRIVATE_LABEL = new Map([
  // Lidl
  ["milbona", "Lidl"], ["italiamo", "Lidl"], ["crownfield", "Lidl"], ["alesto", "Lidl"], ["vemondo", "Lidl"],
  ["chef select", "Lidl"], ["solevita", "Lidl"], ["sondey", "Lidl"], ["realforno", "Lidl"], ["dulano", "Lidl"],
  ["freeway", "Lidl"], ["combino", "Lidl"], ["baresa", "Lidl"], ["nixe", "Lidl"], ["freshona", "Lidl"],
  ["gelatelli", "Lidl"], ["fin carre", "Lidl"], ["fin carré", "Lidl"], ["j.d. gross", "Lidl"], ["maribel", "Lidl"],
  ["snack day", "Lidl"], ["tastino", "Lidl"], ["pikok", "Lidl"], ["lovilio", "Lidl"], ["italiamo lidl", "Lidl"],
  ["belbake", "Lidl"], ["confiserie firenze", "Lidl"], ["campo largo", "Lidl"], ["vita d'or", "Lidl"],
  // Eurospin
  ["land", "Eurospin"], ["dolciando", "Eurospin"], ["tre mulini", "Eurospin"], ["amo essere", "Eurospin"],
  ["amo essere bio", "Eurospin"], ["amo essere biologico", "Eurospin"], ["amo essere eccellente", "Eurospin"], ["amo essere veg", "Eurospin"],
  ["amo essere senza glutine", "Eurospin"], ["amo essere senza lattosio", "Eurospin"],
  ["pascoli italiani", "Eurospin"], ["delizie dal sole", "Eurospin"], ["ondina", "Eurospin"],
  ["fior di natura", "Eurospin"], ["la bottega del gusto", "Eurospin"], ["bottega del gusto", "Eurospin"],
  ["blues", "Eurospin"], ["puertosol", "Eurospin"], ["mambo kids", "Eurospin"], ["don jerez", "Eurospin"],
  ["le nostre stelle", "Eurospin"], ["mister sibamba", "Eurospin"], ["athena", "Eurospin"],
  // Coop
  ["vivi verde", "Coop"], ["fior fiore", "Coop"], ["bene.sì", "Coop"], ["bene si", "Coop"], ["benesì", "Coop"],
  ["spesotti", "Coop"], ["solidal", "Coop"], ["origine coop", "Coop"], ["club 4-10", "Coop"],
  // Conad
  ["verso natura", "Conad"], ["verso natura bio", "Conad"], ["verso natura veg", "Conad"],
  ["sapori & dintorni", "Conad"], ["sapori e dintorni", "Conad"], ["sapori & idee", "Conad"],
  ["piaceri", "Conad"], ["piaceri italiani", "Conad"], ["alimentum", "Conad"], ["conad percorriamo", "Conad"],
  // Esselunga
  ["esselunga smart", "Esselunga"], ["esselunga top", "Esselunga"], ["esselunga equilibrio", "Esselunga"],
  ["esselunga bio", "Esselunga"], ["esselunga naturama", "Esselunga"], ["smart esselunga", "Esselunga"],
  // MD
  ["lettere dall'italia", "MD"], ["vivo meglio", "MD"], ["malga paradiso", "MD"], ["casale paradiso", "MD"],
  ["le specialità di beppe", "MD"], ["ca' bianca", "MD"], ["la fattoria", "MD"],
  // Aldi
  ["cucina nobile", "Aldi"], ["milsani", "Aldi"], ["moser roth", "Aldi"], ["pan del dì", "Aldi"],
  ["bon via", "Aldi"], ["regione che vai", "Aldi"], ["enjoy free", "Aldi"], ["natura felice", "Aldi"],
  // Carrefour
  ["terre d'italia", "Carrefour"], ["carrefour bio", "Carrefour"], ["carrefour classic", "Carrefour"],
  ["carrefour extra", "Carrefour"], ["carrefour sensation", "Carrefour"], ["simpl", "Carrefour"],
  // Despar
  ["despar vital", "Despar"], ["despar premium", "Despar"], ["despar scelgo verde", "Despar"],
  ["despar enjoy", "Despar"], ["despar free from", "Despar"], ["passo dopo passo", "Despar"],
  // Penny
  ["cuor di terra", "Penny"], ["sapor di cascina", "Penny"], ["my bio", "Penny"], ["welless", "Penny"],
  // Pam / Selex / Bennet / Decò
  ["pam panorama", "Pam"], ["pam & panorama", "Pam"], ["i tesori", "Pam"], ["semplici e buoni", "Pam"], ["bio pam", "Pam"],
  ["natura chiama", "Selex"], ["saper di sapori", "Selex"], ["vivi bene", "Selex"], ["le vie dell'uva", "Selex"],
  ["consilia", "Selex"], ["filiera qualità", "Carrefour"],
]);

/** Prefissi di sotto-linee GDO → insegna madre. */
const PREFISSI_GDO = [
  [/^amo essere\b/, "Eurospin"],
  [/^verso natura\b|^sapori\s*[&e]\s*(dintorni|idee)\b|^conad\b/, "Conad"],
  [/^vivi verde\b|^fior fiore\b|^bene\.?s[iì]\b|^coop\b/, "Coop"],
  [/^esselunga\b/, "Esselunga"],
  [/^carrefour\b/, "Carrefour"],
  [/^(de)?spar\b/, "Despar"],
  [/^pam\b/, "Pam"],
];

/** Nomi canonici per i brand e le insegne più comuni (evita "ESSELUNGA", "conad", "muller", ecc.). */
const MARCHE_CANONICHE = new Map([
  ["esselunga", "Esselunga"], ["conad", "Conad"], ["coop", "Coop"], ["carrefour", "Carrefour"],
  ["carrefour bio", "Carrefour Bio"], ["carrefour classic", "Carrefour Classic"],
  ["eurospin", "Eurospin"], ["lidl", "Lidl"], ["md", "MD"], ["aldi", "Aldi"], ["pam", "Pam"],
  ["pam & panorama", "Pam"], ["pam panorama", "Pam"],
  ["despar", "Despar"], ["spar", "Despar"], ["selex", "Selex"], ["consilia", "Consilia"], ["penny", "Penny"],
  ["penny market", "Penny"], ["bennet", "Bennet"], ["deco", "Decò"], ["decò", "Decò"],
  ["tigros", "Tigros"], ["todis", "Todis"], ["crai", "Crai"], ["sigma", "Sigma"], ["iper", "Iper"],
  ["mondelez", "Mondelez"], ["mondelēz", "Mondelez"],
  ["coop bene.si", "Coop Bene.sì"], ["coop bene.sì", "Coop Bene.sì"], ["bene.si", "Bene.sì"],
  ["mulino bianco", "Mulino Bianco"], ["barilla", "Barilla"], ["rummo", "Rummo"], ["de cecco", "De Cecco"],
  ["la molisana", "La Molisana"], ["voiello", "Voiello"], ["garofalo", "Garofalo"],
  ["ferrero", "Ferrero"], ["kinder", "Kinder"], ["nutella", "Nutella"], ["granarolo", "Granarolo"],
  ["parmalat", "Parmalat"], ["zymil", "Zymil"], ["galbani", "Galbani"], ["fage", "Fage"],
  ["muller", "Müller"], ["müller", "Müller"], ["danone", "Danone"], ["activia", "Activia"],
  ["alpro", "Alpro"], ["valsoia", "Valsoia"], ["yomo", "Yomo"], ["mila", "Mila"], ["vipiteno", "Vipiteno"],
  ["rio mare", "Rio Mare"], ["nostromo", "Nostromo"], ["findus", "Findus"], ["orogel", "Orogel"],
  ["amadori", "Amadori"], ["aia", "AIA"], ["rovagnati", "Rovagnati"], ["beretta", "Beretta"],
  ["negroni", "Negroni"], ["citterio", "Citterio"], ["pavesi", "Pavesi"], ["saiwa", "Saiwa"],
  ["misura", "Misura"], ["galbusera", "Galbusera"], ["loacker", "Loacker"], ["riso scotti", "Riso Scotti"],
  ["mutti", "Mutti"], ["cirio", "Cirio"], ["buitoni", "Buitoni"], ["cameo", "Cameo"],
  ["san carlo", "San Carlo"], ["amica chips", "Amica Chips"], ["san benedetto", "San Benedetto"],
  ["sant'anna", "Sant'Anna"], ["estathe", "Estathé"], ["estathé", "Estathé"], ["coca-cola", "Coca-Cola"],
  ["coca cola", "Coca-Cola"], ["pepsi", "Pepsi"], ["nestle", "Nestlé"], ["nestlé", "Nestlé"],
  ["kellogg's", "Kellogg's"], ["kelloggs", "Kellogg's"], ["schar", "Schär"], ["schär", "Schär"],
  ["bauli", "Bauli"], ["novi", "Novi"], ["lindt", "Lindt"], ["alce nero", "Alce Nero"],
  ["probios", "Probios"], ["fiorentini", "Fiorentini"], ["kioene", "Kioene"], ["bonduelle", "Bonduelle"],
  ["valfrutta", "Valfrutta"], ["yoga", "Yoga"], ["zuegg", "Zuegg"], ["rigoni di asiago", "Rigoni di Asiago"],
  ["fattorie osella", "Fattorie Osella"], ["nonno nanni", "Nonno Nanni"], ["philadelphia", "Philadelphia"],
  ["granterre", "GranTerre"], ["parmareggio", "Parmareggio"], ["biraghi", "Biraghi"],
  ["j.d: gross", "J.D. Gross"], ["j.d. gross", "J.D. Gross"],
]);

const INSEGNE_GDO = new Set([
  "Esselunga", "Conad", "Coop", "Carrefour", "Eurospin", "Lidl", "MD", "Aldi",
  "Pam", "Despar", "Selex", "Consilia", "Penny", "Bennet", "Decò", "Tigros", "Todis", "Crai", "Sigma", "Iper",
]);

/** Distanza fra due etichette, pesata su quello che muove il motore. */
const lontano = (a, b) =>
  Math.abs(a.protein - b.protein) / 8 + Math.abs(a.carbs - b.carbs) / 15 + Math.abs(a.sugar - b.sugar) / 10 +
  Math.abs(a.fat - b.fat) / 10 + Math.abs(a.satFat - b.satFat) / 6 + Math.abs(a.fiber - b.fiber) / 6 + Math.abs(a.salt - b.salt) / 1.5;

const SEGNI = { quot: '"', amp: "&", apos: "'", nbsp: " ", lt: "", gt: "", egrave: "è", agrave: "à", ograve: "ò", ugrave: "ù", eacute: "é", rsquo: "'", oacute: "ó", iacute: "í", igrave: "ì" };
const senzaCodici = (s) => s.replace(/&(#39|[a-z]+);?/gi, (tutto, c) => (c === "#39" ? "'" : (SEGNI[c.toLowerCase()] ?? tutto)));
const minuscole = (s) => (/[a-zà-ü]/.test(s) ? s : s.toLowerCase());

function pulisci(nome) {
  let n = senzaCodici(nome).replace(/[®™©"“”]/g, "").replace(/\s+/g, " ").trim();
  n = n
    .replace(/\s*%\s+[A-Z][\w\s.'-]{1,25}$/, "")
    .replace(/\s*[-–,(]?\s*(?:\d+\s*[x×]\s*)?\d+(?:[.,]\d+)?\s*(?:g|gr|kg|ml|cl|l|lt|litri|grammi)\b\.?\)?/gi, "")
    .replace(/\s*[-–,(]?\s*x\s?\d+\)?$/i, "")
    .replace(/^[\s,;:–-]+|[\s,;:–-]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  n = minuscole(n);
  return n.charAt(0).toUpperCase() + n.slice(1);
}

function pulisciSingolaMarca(raw) {
  const b = senzaCodici(raw)
    .replace(/[®™©"“”]/g, "")
    .replace(/[‘’`]/g, "'")
    .replace(/•/g, ".")
    .replace(/:/g, ".")
    .replace(/\s+/g, " ")
    .trim();
  if (!b || b.length < 2 || b.length > 32) return "";
  if (ALFABETO_ESTERO.test(b)) return "";
  if (/\b(s\.?p\.?a|s\.?r\.?l|s\.?n\.?c|s\.?a\.?s|gmbh|sa\/nv|n\.?v|ltd|ag|inc|llc|soc\.?\s*coop|gruppo|italia\s+s\.?p\.?a|holding|distribuzione|alimentari\s+s)\b\.?/i.test(b)) return "";
  if (/^\d+$/.test(b)) return "";
  const key = b.toLowerCase();
  const canon = MARCHE_CANONICHE.get(key) ?? MARCHE_CANONICHE.get(normalizza(b));
  if (canon) return canon;
  return b === b.toLowerCase() || (b === b.toUpperCase() && b.length > 4)
    ? b.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, a, x) => a + x.toUpperCase())
    : b;
}

const GRANDI_BRAND = new Set([...MARCHE_CANONICHE.values()].filter((v) => !INSEGNE_GDO.has(v)));

function estraiMarca(rawMarche, nome) {
  const grezza = senzaCodici(rawMarche ?? "");
  if (CATENE_ESTERE.test(grezza) || ALFABETO_ESTERO.test(grezza)) return null; // Segnale per scartare il prodotto estero.
  const parti = grezza.split(",").map(pulisciSingolaMarca).filter(Boolean);
  if (parti.length === 0) return "";
  const nomeNorm = normalizza(nome);
  const insegna = parti.find((x) => INSEGNE_GDO.has(x));
  const altro = parti.find((x) => !INSEGNE_GDO.has(x));
  if (altro) {
    const k = normalizza(altro);
    const daPrefisso = PREFISSI_GDO.find(([re]) => re.test(k))?.[1];
    const daTabella = PRIVATE_LABEL.get(k) ?? PRIVATE_LABEL.get(altro.toLowerCase());
    // Se il brand è un grande marchio nazionale (es. Barilla, Granarolo), non appiccicare un'insegna GDO.
    const madre = daTabella ?? daPrefisso ?? (GRANDI_BRAND.has(altro) ? undefined : insegna);
    if (madre && !k.includes(normalizza(madre))) {
      if (nomeNorm.includes(k)) return nomeNorm.includes(normalizza(madre)) ? altro : madre;
      const combinata = `${altro} · ${madre}`;
      return combinata.length <= 38 ? combinata : madre;
    }
    return altro;
  }
  return insegna ?? parti[0];
}

const scarti = {};
const catScartate = new Map();
const via = (perche) => void (scarti[perche] = (scarti[perche] ?? 0) + 1);
const visti = new Set();
const out = [];

for (const riga of readFileSync(process.argv[2], "utf8").split("\n")) {
  if (!riga) continue;
  const p = JSON.parse(riga);
  const nomi = p.nomi ?? [];
  const eanIt = /^8[0-3]\d{11}$/.test(p.code);
  const itEsplicito = nomi.find((x) => x.lang === "it")?.text;
  const principale = nomi.find((x) => x.lang === "main")?.text;
  const italiano = itEsplicito ?? principale;
  if (!italiano) { via("senza nome italiano"); continue; }
  if (!/^\d{8,14}$/.test(p.code)) { via("codice strano"); continue; }
  const nome = pulisci(italiano);
  if (nome.length < 3 || nome.length > 70 || !/^[\p{Script=Latin}\p{N}\s\p{P}+&°]+$/u.test(nome)) { via("nome inutile"); continue; }
  if (NON_ITALIANO.test(nome) || ALFABETO_ESTERO.test(nome)) { via("nome estero"); continue; }
  if (!itEsplicito && p.lang !== "it" && !eanIt && MULTI_PAESE_ESTERO.test(nome)) { via("nome multi-paese estero"); continue; }

  const m = estraiMarca(p.marche, nome);
  if (m === null) { via("catena estera"); continue; }
  if (!m && (p.scansioni ?? 0) < 5) { via("senza marca poco scansionato"); continue; }

  const v = p.valori ?? {};
  const kcal = v["energy-kcal"] ?? (v["energy-kj"] ?? v.energy ?? NaN) / 4.184;
  const e = { kcal, protein: v.proteins, carbs: v.carbohydrates, sugar: v.sugars, fiber: v.fiber ?? 0, fat: v.fat, satFat: v["saturated-fat"], salt: v.salt };
  if (Object.values(e).some((x) => !Number.isFinite(x) || x < 0)) { via("etichetta incompleta"); continue; }
  const cat = (p.categorie ?? []).join(" ");
  const alcol = v.alcohol > 0 && ALCOLICI.test(cat) && !SENZA_ALCOL.test(nome) ? v.alcohol * 0.789 : 0;
  const attese = 4 * e.protein + 4 * e.carbs + 9 * e.fat + 2 * e.fiber + 7 * alcol;
  if (e.protein + e.carbs + e.fat + e.fiber > 106 || e.sugar > e.carbs + 1 || e.satFat > e.fat + 0.5 || e.salt > 40 || Math.abs(attese - kcal) > Math.max(25, kcal * 0.22)) {
    via("etichetta che non torna");
    continue;
  }

  const simili = famiglia(cat);
  if (!simili) {
    via("famiglia sconosciuta o esclusa");
    for (const c of (p.categorie ?? []).slice(0, 2)) catScartate.set(c, (catScartate.get(c) ?? 0) + 1);
    continue;
  }
  const letti = new Set(leggiTesto(nome)?.voci.map((x) => x.nome));
  const modello = simili.map((f) => ({ f, d: lontano(e, f.per100) - (letti.has(f.nome) ? 1.5 : 0) })).sort((a, b) => a.d - b.d)[0];
  if (modello.d > 6) { via("niente di simile in archivio"); continue; }

  // Deduplica per nome + marca normalizzati (o stesso nome se la marca è già nel nome).
  const marcaFinale = m;
  const chiave = normalizza(marcaFinale && !normalizza(nome).includes(normalizza(marcaFinale)) ? `${nome} ${marcaFinale}` : nome).replace(/[^a-z0-9]/g, "");
  if (visti.has(chiave)) { via("doppione"); continue; }
  visti.add(chiave);

  const sq = Number(p.porzione);
  const porzione = sq >= 5 && sq !== 100 && sq <= Math.min(500, Math.max(60, modello.f.porzione * 2)) ? Math.round(sq) : Math.min(400, Math.max(5, modello.f.porzione));
  const r1 = (x) => Math.round(x * 10) / 10;
  const upf = p.nova === 4 ? 1 : p.nova ? 0 : modello.f.per100.upf;
  const alcolici = SENZA_ALCOL.test(nome) ? 0 : alcol || (ALCOLICI.test(cat) ? modello.f.per100.alcohol : 0);
  const caffeina = (SENZA_CAFFEINA.test(nome) && !/ciocco|cacao/i.test(nome)) || !CON_CAFFEINA.test(cat)
    ? 0
    : v.caffeine > 0 ? v.caffeine * 1000 : modello.f.per100.caffeine;
  out.push([p.code, nome, marcaFinale, porzione, Math.round(kcal), r1(e.protein), r1(e.carbs), r1(Math.min(e.sugar, e.carbs)), r1(e.fiber), r1(e.fat), r1(Math.min(e.satFat, e.fat)), Math.round(e.salt * 100) / 100, upf, r1(alcolici), Math.round(caffeina), modello.f.nome]);
}

writeFileSync(new URL("../data/prodotti.json", import.meta.url), `[\n${out.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
console.log("tenuti", out.length, "scartati", scarti);
