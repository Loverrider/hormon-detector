/**
 * Alimenti semplici, valori medi per 100 g arrotondati da tabelle di composizione (CREA, USDA).
 * Pasta, riso e cereali sono a crudo, come si pesano in cucina.
 *
 *   Nome;porzione g;altri|nomi;[kcal] proteine carboidrati zuccheri fibre grassi saturi sale IG;extra
 *
 * Senza le kcal (8 numeri) si calcolano dai macronutrienti. Extra: k mg zn (mg), vc caf (mg),
 * vd io se (µg), om = EPA+DHA g, dp = proteine del latte g (nei latticini sono tutte, se manca),
 * alc = etanolo g, fs = quota di zuccheri liberi, upf = quota ultra-processata, pz = peso di un
 * pezzo, resa = quanto pesa nel piatto 1 g di pasta o riso crudo.
 */
export const TABELLA = `
@cereali
Pasta;80;ziti|paccheri|orecchiette|farfalle|mezze maniche|caserecce|trofie|tortiglioni|conchiglie|ditalini|strozzapreti|vermicelli|calamarata|sedani|pasta corta|pasta lunga|pasta di semola|malloreddus|cavatelli|fregola|pici|bigoli|mezze penne|pennette|spaghettoni|gemelli|lumaconi|scialatielli|troccoli|capellini|pasta in bianco|strangozzi|stringozzi|umbricelli|busiate|corzetti|maccheroncini|tonnarelli|mezzi rigatoni|eliche|radiatori|reginette|mafaldine|candele|casarecce|sagne|anelletti|bavette|spaghettini|pasta secca|spaghetti|penne|fusilli|rigatoni|maccheroni|linguine|tagliatelle|bucatini;353 12 71 3 3 1.5 0.3 0.01 50;k190 mg50 zn1.3 se40
Pasta integrale;80;fusilli integrali|rigatoni integrali|spaghetti integrali|penne integrali;345 13.5 63 3 8.5 2.5 0.4 0.01 40;k390 mg120 zn2.7 se45
Riso bianco;80;riso carnaroli|riso vialone nano|riso jasmine|riso in bianco|riso lesso|riso bollito|riso|riso arborio|risotto bianco;345 7 78 0.2 1.2 0.6 0.2 0.01 70;k100 mg28 zn1.2 se12
Riso basmati;80;basmati;349 8.5 77 0.2 1.4 0.7 0.2 0.01 56;k110 mg30 zn1.3 se14
Riso integrale;80;;355 7.8 73 0.9 3.8 2.7 0.6 0.01 50;k250 mg130 zn2 se18
Farro;80;;340 13 66 2.5 8 2.2 0.4 0.01 40;k400 mg125 zn3 se12
Quinoa;70;;368 14 60 3 7 6 0.7 0.01 53;k560 mg197 zn3.1 se8
Couscous;70;cous cous;360 12.5 72 0.8 5 1.2 0.2 0.02 60;k170 mg45 zn0.9 se60
Avena;50;farina d'avena|farina di avena|porridge di avena|overnight oats|fiocchi d'avena|fiocchi di avena|porridge|oatmeal;370 13.5 59 1 10 7 1.2 0.01 52;k400 mg138 zn3.6 se29
Pane bianco;70;pane comune|filone|filoncino|michetta|panini|rosette|pane tostato|tartaruga|sfilatino|pane francese|pane|panino|pagnotta|ciabatta|baguette|rosetta;270 9 54 3 3 1.5 0.3 1.3 72;k110 mg22 zn0.8 se20
Pane integrale;70;;243 10 43 3.5 7 3 0.5 1.2 55;k250 mg76 zn1.8 se30
Pancarré;50;pan bauletto|pane in cassetta;270 8 49 5 3.5 4 0.8 1.2 74;fs0.9 k120 mg24 upf1
Focaccia;100;focaccia genovese|focaccia barese|focaccia al rosmarino|focaccine|focaccina|pizza bianca|schiacciata;310 8 45 2 2.5 11 1.8 1.9 70;k120 mg20 zn0.7 se18
Gallette di riso;20;gallette|galletta;385 8 81 0.5 3.5 3 0.6 0.4 82;k260 mg120 zn2.5 upf0.4 pz9
Cracker;30;crackers;430 10 68 3 3.5 13 2.5 2 70;k130 mg25 upf0.8
Piadina;110;piadina romagnola|piadine|tortillas|wrap|tortilla;310 8 50 2 3 9 3 1.5 66;k110 mg20 upf0.5
Cornflakes;40;special k|cereali integrali|fiocchi di mais|coco pops|nesquik cereali|corn flakes|cereali|cereali da colazione;380 7 84 12 3 1 0.3 1.1 80;fs1 k100 mg20 vd4 upf1
Granola;50;muesli|cereali croccanti;450 9 62 20 7 17 4 0.3 58;fs0.8 k380 mg95 zn2.2 upf0.8
Gnocchi;180;;150 3.8 32 0.8 2 0.4 0.1 0.9 68;k280 mg18 upf0.3
Polenta;200;polenta gialla|polenta bianca|polenta taragna;85 2 18 0.2 1.3 0.5 0.1 0.4 68;k40 mg12
Orzo perlato;70;orzo;10 70 0.5 9 1.4 0.3 0.01 35;k220 mg79 zn2 se30
Grano saraceno;70;;13 62 2 10 3.4 0.7 0.01 50;k460 mg230 zn2.4 se8
Miglio;70;;11 68 1 3.5 4 0.7 0.01 65;k200 mg114 zn1.7 se3
Amaranto;60;;13.5 59 1.7 7 7 1.5 0.01 55;k508 mg248 zn2.9 se19
Bulgur;70;;12 63 0.4 12.5 1.3 0.2 0.04 48;k410 mg164 zn1.9 se2
Riso venere;80;riso nero|riso rosso;8.5 72 1 4 2.8 0.5 0.01 45;k270 mg140 zn2.1 se20
Riso parboiled;80;parboiled;7.5 78 0.3 1.6 0.9 0.2 0.01 57;k150 mg30 zn1 se15
Pasta all'uovo;100;tagliolini|pappardelle|fettuccine|maltagliati|garganelli|spaghetti alla chitarra;13 66 2 3 4.5 1.3 0.06 45;k180 mg45 zn1.5 se45 vd0.3
Pasta di legumi;80;pasta di lenticchie|pasta di ceci|pasta di lenticchie rosse|pasta di piselli|pasta proteica;24 48 2.5 11 2.5 0.4 0.02 28;k900 mg90 zn3.6 se12
Pasta senza glutine;80;pasta di mais|pasta di riso|pasta gluten free;6.5 78 0.6 2 1.6 0.4 0.01 62;k90 mg30 zn0.8
Pasta di farro;80;pasta di grano saraceno|pasta di kamut|pizzoccheri secchi;14 64 3 7 2.5 0.4 0.01 42;k350 mg110 zn2.5 se18
Tortellini;130;cappelletti|agnolotti|tortelli|agnolini|anolini|culurgiones|tortelloni;13 41 2 2.5 8 3.5 1.2 48;k170 mg25 zn1.5 se18 dp3
Ravioli;160;ravioli ricotta e spinaci|ravioli di magro|mezzelune;10 34 2 2.5 6 3.2 0.9 48;k150 mg22 zn1.1 se14 dp4
Farina bianca;50;farina|farina 00|farina 0|semola|semolino;10.5 74 1 2.2 1 0.2 0.01 70;k120 mg20 zn0.7 se15
Farina integrale;50;farina di grano integrale|farina tipo 1|farina tipo 2|farina semi-integrale;12 63 1.5 9.5 2 0.4 0.01 45;k360 mg120 zn2.6 se35
Riso soffiato;30;;6.5 86 1 1.2 0.8 0.2 0.8 85;k100 mg25 zn1 upf0.6
Crusca;10;crusca d'avena|crusca di avena|crusca di frumento;16 26 2 35 6 1.1 0.02 40;k1180 mg450 zn5 se30
Pane di segale;70;pane nero;7.5 43 3 7 1.5 0.2 1.3 55;k220 mg50 zn1.2 se18
Pane ai cereali;70;pane multicereali|pane ai semi|pane ai 5 cereali;10 44 3 6 5 0.7 1.2 58;k220 mg60 zn1.5 se22
Pane di semola;70;pane di altamura|pane pugliese|pane casereccio|pane toscano|pane cafone;9 54 2.5 3.5 1 0.2 1 68;k130 mg28 zn1 se25
Pane senza glutine;70;;3.5 48 4 5 5 0.7 1.2 72;fs0.8 k90 mg18 upf0.7
Pane all'olio;70;panino all'olio|panino al latte|pane al latte|pan brioche;8.5 50 5 3 7 1.5 1.3 72;fs0.6 k110 mg22 zn0.7 se18
Pane azzimo;40;azzime|azzima;10 80 1.5 3 1.4 0.2 0.1 70;k112 mg25 zn0.7
Pane carasau;30;carasau|pane guttiau|carta musica;11 76 2 4 1.5 0.3 1.2 72;k130 mg28 zn0.9 se25
Pane arabo;70;pita|naan|pane pita;8.5 54 2 2.5 1.5 0.3 1.1 68;k120 mg26 zn0.8 se20
Pane fritto;50;crostini di pane|pane tostato con olio;8 50 2.5 3 14 2 1.3 72;k110 mg22 se18
Friselle;50;frisella|freselle|frise;11 73 2.5 5 2 0.4 1.3 66;k200 mg40 zn1.2 se25 pz45
Grissini;30;grissino;11 70 2.5 3.5 9.5 2 1.9 70;k150 mg27 se20 upf0.4 pz6
Taralli;40;tarallo|tarallucci;9 64 2 3 20 3 1.9 68;k130 mg22 upf0.3 pz8
Tigelle;100;tigella|crescentine|crescentina;8 48 2 2.5 8 3 1.5 68;k110 mg20 se18 pz50
Gnocco fritto;90;torta fritta|crescentina fritta|chisolino;7.5 45 2 2 22 7 1.6 68;k100 mg18 se16
Farinata di ceci;130;farinata|cecina|torta di ceci|fainè;8.5 21 1.5 4.5 9.5 1.3 1 38;k300 mg50 zn1.2
Panelle;100;panella;8 22 1.5 4 15 2 1 42;k280 mg45 zn1.1
Popcorn;30;pop corn;9 54 1 10 24 3.5 1.6 65;k290 mg120 zn2.8 upf0.3
Pasta sfoglia;60;sfoglia;5.5 38 1 1.5 28 14 0.9 65;k60 mg12 upf0.6
Pasta frolla;60;frolla;5.5 55 20 1.6 22 12 0.3 62;fs1 k80 mg12
Pasta brisé;60;brise;6.5 45 1.5 1.8 22 11 0.9 62;k80 mg14 upf0.4
Gallette di mais;20;gallette di farro|gallette ai cereali;8 78 0.6 5 2.5 0.4 0.5 78;k250 mg90 upf0.4 pz7
Mais in chicchi per polenta;60;farina di mais|farina per polenta;8.5 74 0.6 3.5 2.5 0.4 0.01 68;k150 mg50 zn1.2
Gnocchi alla romana;200;;7 18 2.5 0.7 11 6.5 1 60;k140 mg12 zn0.8 dp4
Gnocchi di zucca;180;malfatti|gnudi|gnocchi di ricotta|gnocchi di spinaci;6.5 24 2 2 4 2.2 0.9 60;k250 mg22 dp2.5
Spätzle;150;canederli|knodel;7.5 26 1.5 2 7 3 1.1 58;k150 mg18 dp1.5 pz70
@tuberi
Patate;200;patate bollite|patate al vapore|patata lessa|patate a vapore|patata|patate lesse;85 2 18 1 2 0.6 0.1 0.3 72;k430 mg23 vc14
Patatine fritte;130;patate stick|patate dippers|patate fritte|patatine|french fries;310 3.4 40 0.5 3.8 15 2 1.2 75;k570 mg32 vc8 upf0.7
Patatine in busta;40;chips|patatine san carlo|patatine in sacchetto;535 6.5 50 1 4.5 34 4 1.4 70;k1200 mg60 vc10 upf1
Patate dolci;200;patata dolce|batata|patate americane;88 1.6 20 5 3 0.1 0 0.1 61;k390 mg26 vc12
Purè di patate;200;pure|purea|purea di patate;2.3 14.5 1.6 1.4 4.2 2.6 0.7 80;k300 mg18 vc8 dp0.7
Patate al forno;200;patate arrosto|patate sabbiose|patate in padella|patate novelle;2.4 21 1.1 2.3 4.5 0.7 0.6 75;k480 mg26 vc12
Topinambur;150;;2 13 9 1.6 0.1 0 0.01 50;k430 mg17 vc4
Tapioca;50;manioca;0.5 82 3 1 0.1 0 0.01 70;k30
Crocchette di patate;120;crocche|panzerotti di patate|crocchette;4.5 26 1 2.2 12 2.5 1.1 74;k350 mg22 vc6 dp1 upf0.4 pz35
@legumi
Ceci;150;ceci in scatola|ceci lessi|hummus di ceci;130 7.5 19 2 6.5 2.6 0.3 0.3 30;k250 mg42 zn1.3 se4
Hummus;50;;270 7 15 1 6 19 2.6 1.1 25;k230 mg70 zn1.4 upf0.2
Lenticchie;150;lenticchie rosse|lenticchie decorticate|lenticchie lesse|lenticchia|zuppa di lenticchie;110 8.5 17 1.5 7.5 0.5 0.1 0.3 30;k360 mg36 zn1.3 se3
Fagioli;150;fagioli neri|fagioli rossi|fagioli bianchi|fagioli bianchi di spagna|azuki|fagioli azuki|borlotti|fagioli cannellini|fagioli messicani|legumi|legumi misti|fagioli borlotti|cannellini;110 7.5 17 1 7.5 0.6 0.1 0.5 32;k370 mg45 zn1 se2
Piselli;120;pisellini|taccole;78 5.5 11 4 5.5 0.4 0.1 0.2 45;k220 mg32 zn1 vc20
Tofu;125;tofu affumicato|tofu al naturale;130 14 2.5 0.6 1.5 8 1.2 0.05 15;k170 mg45 zn1.4 se13
Edamame;100;soia;121 12 9 2.2 5 5 0.6 0.1 18;k436 mg64 zn1.4
Fave;120;fava|fave fresche;6 6 3 6 0.4 0.1 0.05 40;k210 mg34 zn1 vc25
Lupini;50;lupino;15 7 0.5 5 2.9 0.4 1.8 15;k245 mg54 zn1.4 pz2
Cicerchie;150;;8.5 17 1 6 0.6 0.1 0.3 32;k300 mg40 zn1.2
Seitan;100;;22 5 0.5 1 1.5 0.2 1.2 30;k100 mg20 zn1.5 se30 upf0.3
Tempeh;100;;19 4 1 6 8 1.6 0.03 15;k410 mg80 zn1.1
Burger vegetale;100;burger vegano|hamburger vegetale|hamburger vegano|polpette vegetali|polpette vegane|burger di ceci|burger di lenticchie|burger di soia;15 12 2 5 10 1.5 1.2 35;k350 mg45 zn1.6 upf0.9
Soia disidratata;40;soia ristrutturata|bocconcini di soia|spezzatino di soia;48 22 7 15 2 0.4 0.05 18;k2200 mg300 zn4.5
Falafel;120;;11 26 2 6 14 2 1.2 38;k450 mg65 zn1.5 upf0.3 pz20
@carne
Petto di pollo;150;pollo ai ferri|pollo in padella|straccetti di pollo|bocconcini di pollo|pollo bollito|pollo lesso|pollo grigliato|pollo alla piastra|petti di pollo|pollo|pollo alla griglia|pollo arrosto;150 29 0 0 0 3.5 1 0.2 0;k330 mg29 zn1 se26 io5
Pollo fritto;180;pollo impanato|pepite di pollo|bastoncini di pollo|cordon bleu|spinacine|spinacina|nuggets|nugget|crocchette di pollo|cotoletta di pollo|chicken wings|alette di pollo;270 18 14 0.5 1 16 3 1.4 70;k260 mg24 zn0.9 se20 upf0.8
Manzo magro;150;fettine|fettine di manzo|filetto di manzo|scamone|girello|noce di manzo|roastbeef|arrosto|arrosto di manzo|carne alla griglia|grigliata|grigliata di carne|grigliata mista|tagliata di manzo|bistecche|manzo|bistecca|bistecca di manzo|tagliata|filetto|fettina|roast beef|carne rossa|carne;180 28 0 0 0 7.5 3 0.2 0;k350 mg24 zn5.5 se25 vd0.2 io5
Macinato di manzo;150;carne trita|macinata|trita|hamburger di chianina|svizzere|burger di manzo|macinato di vitello|macinato|hamburger di manzo|svizzera|polpette|polpetta;235 24 1 0 0 15 6 0.4 0;k310 mg20 zn5 se21
Maiale;150;capocollo di maiale|braciole|braciole di maiale|bistecca di maiale|stinco|stinco di maiale|coppa di maiale|braciola|pulled pork;215 26 0 0 0 12 4.3 0.5 0;k360 mg25 zn2.4 se35 vd0.7
Agnello;150;abbacchio;240 25 0 0 0 15 6.8 0.2 0;k310 mg23 zn4.5 se26
Fegato;120;fegatini|fegatini di pollo|fegato di vitello|pate di fegato;175 27 5 0 0 5 1.7 0.2 0;k350 mg21 zn5 se36 vd1.2 vc2 io14
Tacchino;150;fesa di tacchino|petto di tacchino|arrosto di tacchino|rollè di tacchino;28 0 0 0 2 0.7 0.2 0;k320 mg27 zn1.8 se24
Coscia di pollo;180;cosce di pollo|sovracosce|sovracosce di pollo|fusi di pollo|pollo allo spiedo|pollo intero|galletto;25 0 0 0 11 3 0.3 0;k250 mg22 zn2 se22 pz110
Cotoletta;150;cotoletta alla milanese|cotoletta di maiale|cotolette|cotoletta alla palermitana|orecchia d'elefante;20 13 0.6 0.8 14.5 3.5 1 70;k280 mg24 zn2.8 se20
Scaloppine;150;scaloppina|scaloppine al limone|scaloppine al vino|scaloppine al marsala|scaloppine ai funghi;22 4 0.3 0.2 9.5 3.5 0.8 60;k300 mg22 zn2.6 se18
Bistecca alla fiorentina;250;fiorentina|costata|t-bone|entrecote|controfiletto|ribeye|tomahawk;26 0 0 0 13 5.3 0.3 0;k340 mg22 zn5.5 se25 vd0.2
Vitello;150;fesa di vitello|girello di vitello|arrosto di vitello|fettina di vitello|noce di vitello;28 0 0 0 4 1.5 0.2 0;k340 mg25 zn3 se14
Coniglio;150;coniglio arrosto|coniglio al forno;26 0 0 0 8 2.6 0.2 0;k330 mg22 zn1.6 se30
Anatra;150;petto d'anatra|oca|petto di anatra;24 0 0 0 15 4.5 0.3 0;k250 mg18 zn2.2 se22
Carne di cavallo;150;cavallo|sfilacci|sfilacci di cavallo;27 0.5 0 0 3.5 1.2 0.3 0;k350 mg25 zn4 se11
Selvaggina;150;cinghiale|cervo|capriolo|lepre|fagiano;28 0 0 0 4.5 1.5 0.2 0;k350 mg27 zn3.5 se15
Costine di maiale;200;costine|puntine|ribs|spuntature|puntine di maiale;22 0 0 0 22.5 8.3 0.6 0;k260 mg18 zn3.6 se30 vd0.8
Filetto di maiale;150;lonza|lonza di maiale|arista|arista di maiale|filettino di maiale;27 0 0 0 5.5 2 0.3 0;k390 mg27 zn2.2 se36 vd0.4
Porchetta;100;porchetta di ariccia;22 0.5 0 0 20 7 2 0;k300 mg20 zn2.2 se28
Tartare di manzo;150;tartare|tartara|battuta di fassona|carne cruda|carpaccio di manzo|carpaccio|battuta al coltello;22 0.5 0.3 0 5.5 2.2 0.7 0;k340 mg22 zn4.6 se18
Arrosticini;160;arrosticino|spiedini di pecora;23 0 0 0 16 7 0.9 0;k300 mg22 zn4 se22 pz20
Spiedini di carne;180;spiedini|spiedino|spiedini misti;21 1.5 1 0.4 13 4.5 0.9 20;k300 mg22 zn2.5 se20 pz90
Trippa;250;trippa alla romana|trippa alla fiorentina|lampredotto;12 3.5 2 0.7 6.5 2.6 0.9 25;k150 mg12 zn1.8 se14 vc4
Cuore e rognone;120;rognone|cuore|frattaglie|coratella;22 1 0 0 5 1.8 0.4 0;k280 mg20 zn2.8 se60
Lingua;120;lingua salmistrata|lingua di vitello;19 1 0 0 16 7 1.6 0;k200 mg16 zn3.5
Pecora;150;montone|castrato|capretto;25 0 0 0 12 5.5 0.3 0;k300 mg22 zn4.5 se20
Manzo sfilacciato;120;pulled beef|pulled chicken|carne sfilacciata|straccetti di manzo|straccetti;26 2 1.5 0.2 9 3.4 0.9 40;k320 mg22 zn5 se22
@salumi
Prosciutto crudo;60;prosciutto di parma|san daniele|prosciutto san daniele|culatello|jamon|fiocco di prosciutto|crudo di parma|crudo;215 28 0.3 0 0 11 3.8 5 0;k500 mg25 zn2.5 se20 upf0.3
Prosciutto cotto;60;cotto|prosciutto di praga|prosciutto arrosto|prosciutto;135 20 1.2 1 0 5.5 2 1.8 0;fs1 k300 mg20 zn1.8 upf1
Salame;50;salame milano|salame piccante|salamino piccante|finocchiona|ventricina|spianata|spianata calabra|chorizo|pepperoni|salame felino|cacciatore|cacciatorino|affettati misti|tagliere di salumi|salumi|affettati|soppressata|salamino;390 24 1.5 0.5 0 32 11.5 3.9 0;k400 mg20 zn3 se18 upf1
Salsiccia;120;luganega|salsiccia di suino|salsicce alla griglia|salsiccia di norcia|salsicce;300 16 1 0.5 0 26 9 2.2 0;k250 mg17 zn2.2 se16 upf0.9
Pancetta;40;pancetta affumicata|pancetta tesa|pancetta a cubetti|bacon;450 15 0.7 0.3 0 43 15 2.8 0;k220 mg14 zn1.6 se18 upf0.7
Speck;50;speck alto adige;29 0.5 0.5 0 19 6.8 4 0;k400 mg24 zn3 se18 upf0.4
Bresaola;60;bresaola della valtellina|carne secca|carne salada;32 0.5 0 0 2.5 0.9 3.7 0;k630 mg28 zn4.5 se20 upf0.3
Mortadella;60;mortazza;15 1.5 0.5 0 25 8.5 2.2 0;k180 mg13 zn1.6 se13 upf1
Coppa;50;capocollo;26 0.5 0 0 30 10.5 4.2 0;k380 mg20 zn3.3 se20 upf0.4
Nduja;20;'nduja;12 2 1 0 49 18 2.8 0;k250 mg15 zn1.6 upf0.5
Cotechino;120;zampone|musetto;21 0.5 0 0 28 10 2.2 0;k250 mg18 zn3 se18 upf0.7
Lardo;20;lardo di colonnata;3 0 0 0 88 33 3 0;k60 mg4 zn0.4
Guanciale;35;;8 0.5 0 0 69 25 2.6 0;k150 mg10 zn1.2 se10
Affettato di tacchino;60;fesa di tacchino affettata|affettato di pollo|petto di pollo affettato|arrosto di tacchino affettato;20 2 1 0 2 0.6 2 0;fs1 k300 mg20 zn1.4 upf1
Würstel;100;wurstel di pollo|frankfurter;12.5 2 1 0 24 8.8 2.3 0;fs1 k150 mg12 zn1.5 se12 upf1 pz25
@pesce
Salmone;150;filetto di salmone|salmone alla griglia|salmone in padella|salmone al cartoccio|salmone al forno|trancio di salmone;206 22 0 0 0 13 2.6 0.15 0;k380 mg30 zn0.4 om2.1 vd11 io14 se41
Salmone affumicato;60;;170 22 0.5 0.3 0 9 1.8 3 0;k330 mg26 om1.8 vd10 io12 se32 upf0.3
Tonno in scatola;80;tonno sott'olio sgocciolato|tonno rio mare|tonno in olio|tonno sottolio|scatoletta di tonno|tonno|tonno al naturale|tonno sott'olio;150 25 0 0 0 5.5 0.9 1 0;k240 mg27 zn0.7 om0.3 vd2.5 io12 se70
Sgombro;130;aringhe|sugarello|aguglia|lampuga|aringa|pesce azzurro;205 20 0 0 0 14 3.4 0.3 0;k350 mg40 zn0.9 om2 vd9 io45 se44
Merluzzo;170;filetto di merluzzo|persico|halibut|pangasio|palombo|razza|pesce al vapore|pesce bollito|filetto di pesce|pesce bianco|nasello|platessa|sogliola|pesce;85 19 0 0 0 0.8 0.2 0.25 0;k400 mg30 zn0.5 om0.2 vd1.2 io110 se33
Orata o branzino;170;ricciola|dentice|sarago|triglie|triglia|rombo|pescatrice|coda di rospo|cernia|gallinella|pagello|ombrina|spigola al sale|orata al forno|orata al sale|branzino al forno|scorfano|pesce al cartoccio|pesce al sale|grigliata di pesce|orata|branzino|spigola|pesce al forno|pesce alla griglia;125 21 0 0 0 4.5 1 0.25 0;k370 mg30 zn0.5 om0.7 vd4 io30 se36
Gamberi;130;gamberone|gambero|gamberi rossi|code di gambero|gamberi alla griglia|gamberetto|gamberetti|scampi|gamberoni|mazzancolle;92 20 0.5 0 0 1.2 0.3 0.8 0;k230 mg37 zn1.5 om0.3 io35 se38
Cozze e vongole;150;soute di cozze|telline|fasolari|impepata di cozze|cozze gratinate|misto mare|cozze|vongole|frutti di mare;90 13 4 0 0 2.3 0.5 1 0;k320 mg35 zn3.5 om0.5 vd1 io120 se50
Calamari fritti;150;frittura di pesce|fritto misto;235 14 15 0.5 0.8 13 2 1.3 65;k220 mg28 zn1.2 om0.3 io25 se35 upf0.3
Tonno fresco;150;trancio di tonno|tataki di tonno|tagliata di tonno|tonno alla griglia;24 0 0 0 5 1.3 0.1 0;k400 mg35 zn0.7 om0.8 vd5 io15 se70
Sardine;120;sarde|sardina|sarde fresche;21 0.5 0 0 7 2 0.3 0;k380 mg35 zn1.4 om1.6 vd7 io30 se50 pz35
Alici fresche;120;alici|acciughe fresche|alici marinate;17 1.5 0 0 2.6 0.8 0.4 0;k280 mg40 zn1.7 om0.9 vd6 io55 se37
Acciughe sott'olio;15;acciughe|acciuga|alici sott'olio|filetti di acciuga|acciughe sotto sale;26 0 0 0 10.5 2.2 13 0;k500 mg60 zn2.4 om1.5 vd2 io40 se60 pz4
Baccalà;150;stoccafisso|baccala al vapore;22 0 0 0 0.6 0.1 1.8 0;k300 mg28 zn0.6 om0.2 vd1 io110 se35
Trota;150;salmerino|trota salmonata;20 0 0 0 5.5 1.2 0.2 0;k400 mg27 zn0.5 om0.9 vd8 io10 se20
Pesce spada;150;spada|trancio di pesce spada;20 0 0 0 4.3 1.1 0.3 0;k320 mg29 zn0.8 om0.8 vd12 io20 se55
Anguilla;120;capitone|unagi;17 0 0 0 18 4.5 0.2 0;k250 mg19 zn1.6 om0.8 vd18 io20 se7
Polpo;150;polipo|insalata di polpo|polpo alla griglia;16 2 0 0 1.2 0.3 0.8 0;k320 mg35 zn1.7 om0.2 io50 se45
Calamari;150;calamaro|totani|seppie|seppia|moscardini|calamari alla griglia|calamari ripieni;15.5 2 0 0 1.6 0.4 0.6 0;k280 mg35 zn1.6 om0.4 io30 se45
Ostriche;100;ostrica;9 4.5 0 0 2.3 0.5 1 0;k170 mg35 zn20 om0.6 vd3 io100 se40 pz12
Astice e crostacei;150;astice|aragosta|granchio|polpa di granchio|crostacei|king crab;19 0.5 0 0 1 0.2 0.8 0;k280 mg38 zn3 om0.2 io100 se50
Surimi;80;bastoncini di surimi|bastoncini di granchio;8 15 6 0 0.6 0.1 1.8 55;fs0.7 k50 mg20 om0.1 se20 upf1
Ricci di mare;50;ricci;13.3 3 0 0 4.8 1.2 0.7 0;k450 mg30 zn1.5 om1 vd2 io100 se40
Bottarga;10;;45 2 0 0 16 4 6 0;k300 mg40 zn4 om2 vd8 io60 se90
Uova di pesce;15;caviale|uova di salmone|ikura|uova di lompo|tobiko;24 3 0 0 12 3 3.5 0;k150 mg60 zn1 om3 vd10 io60 se60
Bastoncini di pesce;120;bastoncini findus|filetti di pesce impanati|croccole;12.5 19 1 1.2 8 1 0.9 60;k220 mg22 zn0.4 om0.2 io50 se18 upf0.8 pz28
Sgombro in scatola;90;sgombro sott'olio|filetti di sgombro|sgombro al naturale;22 0 0 0 14 3 1.1 0;k250 mg28 zn0.9 om2 vd7 io30 se40
Capesante;120;capasanta|canestrelli;18 3 0 0 0.8 0.2 0.7 0;k350 mg40 zn1.2 om0.2 io50 se25
@uova
Uova;110;uova al tegamino|uovo al tegamino|uova fritte|uovo fritto|uovo strapazzato|uova al bacon|uovo|uova strapazzate|uovo sodo|uova sode;145 12.5 0.7 0.4 0 10 3.1 0.35 0;k135 mg12 zn1.2 vd2 io50 se30 pz55
Albumi;150;albume;48 11 0.7 0.7 0 0.2 0 0.42 0;k160 mg11 se20
Frittata;160;omelette|frittata di uova|omelette al formaggio;11.5 1 0.5 0 13.5 4.2 0.8 0;k140 mg12 zn1.2 vd1.9 io45 se28
Uovo in camicia;55;uova in camicia|uova alla coque|uovo alla coque|uova barzotte;12.5 0.7 0.4 0 10 3.1 0.4 0;k135 mg12 zn1.2 vd2 io50 se30 pz55
Tuorlo;18;tuorli|tuorlo d'uovo;16 1 0.5 0 29 9 0.1 0;k110 mg10 zn3 vd4.5 io140 se50 pz18
@latticini
Latte intero;200;latte;64 3.3 4.8 4.8 0 3.6 2.2 0.1 31;k150 mg11 zn0.4 io15 se3
Latte scremato;200;latte senza lattosio|latte zymil|latte magro|latte ps|latte parzialmente scremato;42 3.4 5 5 0 0.9 0.6 0.1 32;k160 mg11 zn0.4 io15 se3
Bevanda vegetale;200;latte di riso|latte di cocco da bere|bevanda di soia|bevanda di avena|bevanda di mandorla|latte d'avena|latte di soia|latte di avena|latte di mandorla|latte vegetale;42 1.5 5 3 0.7 1.7 0.2 0.1 55;fs0.8 k90 mg10 upf0.8 dp0
Yogurt greco;170;fage;75 9.5 3.8 3.8 0 2.2 1.4 0.1 12;k145 mg11 zn0.6 io30 se10
Yogurt bianco;125;yogurt intero|yogurt magro|yogurt naturale|yogurt al naturale|yogurt;62 3.8 4.7 4.7 0 3.2 2.1 0.1 25;k170 mg13 zn0.6 io25 se3
Yogurt alla frutta;125;yogurt fragola;98 3.2 14.5 13.5 0.2 3 2 0.1 40;fs0.7 k160 mg12 io20 upf0.9
Whey;30;caseine|proteine isolate|proteine del siero|iso whey|shaker proteico|proteine in polvere|proteine whey|shake proteico|frullato proteico;390 78 8 6 0 6 3 0.8 20;k500 mg60 zn1.5 se15 upf1
Kefir;150;kefir di latte;3.3 4.5 4.5 0 2.5 1.6 0.1 25;k150 mg12 zn0.4 io20 se3
Yogurt greco magro;170;yogurt greco 0%|yogurt greco 0|fage 0%|fage 0|skyr|skyr bianco;10.3 3.6 3.6 0 0.2 0.1 0.1 12;k145 mg11 zn0.6 io30 se10
Yogurt greco alla frutta;150;skyr alla frutta|yogurt proteico|yogurt greco al miele|budino proteico;8 11 10.5 0.2 0.4 0.2 0.1 28;fs0.55 k140 mg12 io25 se8 upf0.7
Panna;30;panna da cucina|panna fresca|panna liquida|panna acida;2.4 3.5 3.5 0 31 20 0.1 15;k100 mg8 io10
Panna montata;40;;2 14 14 0 28 18 0.1 50;fs0.75 k80 mg6 upf0.3
Besciamella;60;;4 10 4 0.3 10.5 6.3 0.7 55;k140 mg12 zn0.4 io10 dp2.7
Latte di capra;200;latte di pecora;3.6 4.6 4.6 0 4.3 2.7 0.1 28;k190 mg13 zn0.4 io15 se2
Latte condensato;20;;8 55 55 0 8.7 5.5 0.3 61;fs0.8 k370 mg26 zn1 upf0.5
Latte in polvere;25;;26 38 38 0 27 17 0.9 30;k1300 mg85 zn3.3 io50 se16
Yogurt da bere;200;actimel|yogurt da bere alla frutta|yakult;2.8 12.5 12 0.2 1.4 0.9 0.1 38;fs0.65 k140 mg11 io18 upf0.8
Yogurt di soia;125;yogurt vegetale|yogurt di cocco;4 5 4 0.8 2.5 0.4 0.1 30;fs0.8 k130 mg18 dp0 upf0.7
Proteine vegane;30;proteine vegetali in polvere|proteine della soia|proteine di piselli|proteine isolate della soia;75 6 1 4 6 1 2.5 25;k400 mg120 zn4 dp0 upf1
@formaggi
Mozzarella;125;mozzarella light|bocconcini di mozzarella|mozzarelline|treccia|mozzarella per pizza|fior di latte;255 18 1.5 0.8 0 19.5 12.5 0.6 0;k80 mg15 zn2.8 io20 se14
Parmigiano;20;parmigiano reggiano|grana grattugiato|parmigiano grattugiato|scaglie di grana|scaglie di parmigiano|trentingrana|grana|grana padano|formaggio grattugiato;400 33 0 0 0 30 19.5 1.8 0;k100 mg43 zn4 io30 se12
Formaggio stagionato;50;tagliere di formaggi|formaggi misti|cheddar|provolone dolce|provolone piccante|halloumi|raclette|formaggio|formaggi|provolone;360 24 1 0.5 0 29 18.5 1.8 0;k90 mg28 zn3.5 io25 se14
Ricotta;100;ricotta di pecora|ricotta vaccina|ricotta fresca;150 10 3.5 3 0 10.5 6.8 0.4 20;k110 mg11 zn0.8 io15 se10
Mozzarella di bufala;125;bufala|bufala campana;17 0.4 0.4 0 24 15.5 0.6 0;k90 mg13 zn2.5 io20 se10
Burrata;125;stracciatella;12 2 2 0 25 16 0.4 0;k90 mg10 zn1.5 io15 se8
Pecorino;25;pecorino romano|pecorino sardo|pecorino toscano;26 0.5 0 0 32 20 3.5 0;k90 mg30 zn3 io30 se14
Gorgonzola;40;zola|formaggio erborinato|roquefort;19 1 0 0 27.5 18 1.7 0;k110 mg22 zn2.6 io20 se10
Stracchino;80;crescenza|squacquerone|certosa;17 1.5 1.5 0 24 15.5 0.9 0;k110 mg18 zn2.2 io20 se8
Feta;60;primo sale|formaggio greco;15.5 1.5 1 0 21.5 14 2.5 0;k70 mg19 zn2.8 io20 se14
Scamorza;60;provola|scamorza affumicata|caciocavallo|provola affumicata|provoletta;25 1 1 0 25.5 16 1.5 0;k90 mg25 zn3.4 io22 se14
Formaggio spalmabile;40;philadelphia|robiola|formaggio fresco|formaggio cremoso;6.5 4 4 0 21.5 14 0.8 10;k130 mg9 zn0.5 io12 upf0.4
Fiocchi di latte;150;cottage cheese|jocca|fiocchi di formaggio;11.5 3 3 0 4.5 3 0.9 10;k100 mg9 zn0.5 io20 se10
Mascarpone;50;;5 4 4 0 44 29 0.1 10;k100 mg8 zn0.4 io12
Sottilette;25;sottiletta|formaggio fuso|formaggini|formaggino|cheddar a fette;15 5 5 0 21 13.5 2.7 15;k200 mg22 zn2.3 io20 upf0.9 pz20
Emmental;50;edam|gouda|leerdammer|gruyere|groviera;28 0.5 0 0 29 19 1 0;k90 mg35 zn4.3 io25 se11
Caprino;50;formaggio di capra|chevre;18 1 1 0 20.5 14 1.2 0;k100 mg17 zn1 io15 se4
Brie;50;camembert|tomino|tomini|tomino alla piastra;20 0.5 0.5 0 27 17 1.6 0;k150 mg20 zn2.4 io20 se14 pz80
Taleggio;50;fontina|fontal|asiago|montasio|bitto|toma|casera;23 0.7 0 0 28 18.5 1.8 0;k90 mg25 zn3.3 io22 se13
Ricotta salata;20;cacioricotta;20 2 1.5 0 21 14 3.5 0;k110 mg20 zn2 io20
@verdura
Insalata;80;lattuga iceberg|iceberg|songino|misticanza|insalatina|insalata di pomodori|soncino|crescione|lattughino|lattuga|rucola|valeriana|insalata verde|insalata mista;18 1.4 2.5 1.5 1.8 0.2 0 0.05 15;k270 mg18 vc14
Verdure miste;200;verdure saltate|verdure cotte|verdure lesse|verdure bollite|verdure al vapore|verdure in padella|verdure crude|ortaggi|pinzimonio|ratatouille|caponatina|verdure|verdura|contorno|verdure grigliate|verdure al forno|minestrone;35 1.8 5 3 2.6 0.5 0.1 0.15 25;k260 mg20 vc16
Broccoli;200;broccolo al vapore|broccoli al vapore|broccoli lessi|broccolo;33 3 4 1.7 3 0.4 0.1 0.1 15;k320 mg22 zn0.4 vc70 se3
Spinaci;200;spinaci lessi|spinacino|spinacini|agretti|ortiche|borragine;25 3 1.8 0.4 2.3 0.4 0.1 0.2 15;k500 mg75 zn0.6 vc25 io5
Pomodori;150;pelati|polpa di pomodoro|pomodori pelati|passata di pomodoro|datterini|pomodoro datterino|pomodori ciliegino|ciliegini|concentrato di pomodoro|pomodorino|pachino|pomodoro|pomodorini|passata|sugo di pomodoro|salsa di pomodoro|sugo|al pomodoro;22 1 3.8 3.2 1.3 0.2 0 0.1 20;k250 mg11 vc18
Carote;100;carote lesse|carote crude|carotine|carota;38 0.9 7.8 5 2.8 0.2 0 0.17 39;k320 mg12 vc6
Peperoni;150;friggitelli|peperonata|peperoni grigliati|peperone crusco|peperoni al forno|peperone;28 1 5 4 2 0.3 0 0.01 15;k200 mg12 vc130
Funghi;150;funghi trifolati|funghi porcini|pleurotus|finferli|chiodini|funghi champignon|shiitake|fungo|champignon|porcini;25 3 2 1.5 2.2 0.3 0.1 0.02 15;k320 mg10 zn0.6 vd0.4 se10
Avocado;100;avocadi|guacamole;165 2 1.8 0.6 6.7 15.5 2.3 0.02 10;k485 mg29 zn0.6 vc10
Olive;30;oliva|olive nere|olive verdi|olive taggiasche|olive di gaeta;170 1 3 0.5 3.2 17 2.3 3 15;k30 mg8
Mais;80;mais dolce|pannocchia|pannocchie;98 3 18 4 2.4 1.4 0.2 0.5 55;k210 mg26
Zucchine;200;zucchina|zucchine grigliate|zucchine trifolate|fiori di zucca;1.3 1.5 1.3 1.2 0.1 0 0.05 15;k264 mg16 vc11
Melanzane;200;melanzana|melanzane grigliate;1.1 2.6 2.6 2.6 0.4 0.1 0.05 15;k184 mg12 vc4
Fagiolini;200;fagiolino|cornetti verdi|tegoline;2.1 2.4 2.4 2.9 0.1 0 0.05 20;k280 mg20 vc6
Asparagi;150;asparago;3.3 3.3 3.3 2 0.2 0 0.02 15;k200 mg13 vc18 se2
Finocchi;150;finocchio;1.2 1 1 2.2 0 0 0.05 15;k394 mg14 vc12
Carciofi;150;carciofo|cuori di carciofo|carciofi alla romana|carciofi alla giudia|carciofini;2.7 2.5 1.9 5.5 0.2 0 0.2 15;k376 mg45 zn0.6 vc12
Cavolfiore;200;cavolfiori|broccolo romanesco;3.2 2.7 2.4 2.4 0.2 0 0.05 15;k350 mg17 vc59
Cavolo;200;verza|cavolo cappuccio|crauti|cavolo rosso|cavolo cinese|pak choi;2 3 2.9 2.7 0.1 0 0.1 15;k260 mg14 vc45
Cavoletti di Bruxelles;150;cavoletti|cavolini|cavolini di bruxelles;4.2 4.2 3.3 5 0.5 0.1 0.05 15;k450 mg20 vc80
Cime di rapa;200;friarielli|broccoletti|friariello;2.9 2 2 2.9 0.3 0 0.05 15;k250 mg30 vc110
Bietole;200;bietola|coste|erbette;1.5 2.8 2.8 1.5 0.1 0 0.4 15;k300 mg75 vc24
Cicoria;200;catalogna|puntarelle|radicchio|indivia|scarola|tarassaco;1.5 1.2 1 3 0.2 0 0.05 15;k320 mg20 vc14
Cavolo nero;150;kale|cavolo riccio;3.5 3 1 3.8 0.8 0.1 0.08 15;k450 mg40 zn0.5 vc100
Cetrioli;150;cetriolo;0.7 1.8 1.8 0.8 0.4 0 0.02 15;k140 mg13 vc11
Cipolla;50;cipolle|scalogno|cipollotto|cipolla rossa|cipolla di tropea|porro|porri;1 5.7 5.7 1.4 0.1 0 0.02 15;k160 mg11 vc6
Aglio;4;aglio in polvere;0.9 8.4 8.4 3 0.6 0 0.01 15;k400 mg25 vc10
Sedano;50;;2 2.4 2.2 1.6 0.2 0 0.3 15;k280 mg12 vc10
Zucca;200;zucca al forno|zucca arrosto;1.1 3.5 2.5 1 0.1 0 0.01 65;k300 mg12 vc9
Barbabietola;120;barbabietole|rapa rossa|rape rosse|rape;1.1 5 5 2.6 0 0 0.15 60;k320 mg23 vc7
Ravanelli;50;ravanello|daikon;0.8 1.8 1.8 1.3 0.1 0 0.1 15;k240 mg9 vc18
Pomodori secchi;20;pomodoro secco|pomodorini secchi;13 35 30 11 3 0.4 4 35;k3200 mg180 zn1.9 vc35
Alghe;5;alga nori|nori|alga wakame|wakame|alga kelp|kelp|kombu;25 10 1 30 2.5 0.5 3 20;k1500 mg300 zn3 io5000
Sottaceti;40;giardiniera|cetriolini|cetriolini sottaceto|cipolline sottaceto;0.9 2.5 2 1.6 0.2 0 2 15;k130 mg10
Capperi;10;cappero;2.4 1.7 0.4 3.2 0.9 0.2 6 15;k40 mg33
Verdure sott'olio;50;sott'oli|carciofini sott'olio|funghi sott'olio|melanzane sott'olio|antipasto di verdure;1.5 3.5 2.5 2.5 14 2 1.6 15;k180 mg15
Tartufo;5;tartufo nero|tartufo bianco;6 0.7 0 8 0.5 0.1 0.1 15;k400 mg25
Germogli;50;germogli di soia|soia fresca;3 3 2 1.8 0.2 0 0.02 20;k150 mg21 vc13
Spezie ed erbe;1;pepe|pepe nero|basilico|prezzemolo|origano|rosmarino|spezie|curcuma|curry|cannella|zenzero|paprika|menta|salvia|timo|erbe aromatiche|erba cipollina|peperoncino|zafferano|noce moscata|alloro|aneto|coriandolo|cumino|vaniglia|erbe;0 0 0 0 0 0 0 0
@frutta
Banana;120;banane;89 1.1 20.5 13 2.6 0.3 0.1 0 51;k360 mg27 vc9
Mela;180;mela cotta|mele cotte|mela verde|mele|pere;54 0.3 12 10.5 2.4 0.2 0 0 36;k110 mg5 vc5
Arancia;180;arancio|pomelo|agrumi|arance rosse|arance;45 0.9 9 9 2.3 0.1 0 0 43;k180 mg10 vc53
Frutti di bosco;125;lampone|mora|ribes|acai|gelsi|lamponi|more;45 0.9 8 6.5 3.2 0.4 0 0 30;k140 mg13 vc35
Kiwi;100;kiwi giallo;58 1.1 11.5 9 3 0.5 0 0 50;k310 mg17 vc90 pz75
Datteri;30;dattero;285 2.2 68 63 7.5 0.3 0 0 55;fs0.3 k650 mg50 pz10
Pera;180;;0.3 11 10 3 0.2 0 0 38;k127 mg7 vc4
Fichi;100;fico;0.9 14 14 2.5 0.2 0 0 55;k270 mg18 vc7 pz50
Fichi d'India;150;fico d'india;0.8 11 11 4 0.3 0 0 40;k190 mg60 vc18 pz100
Ciliegie;150;ciliegia|amarene|amarena;0.8 11 10.5 1.5 0.1 0 0 25;k229 mg11 vc11
Ananas;150;ananas fresco;0.5 11 10.5 1.3 0.1 0 0 59;k250 mg14 vc30
Mango;150;;0.8 13 12.5 1.6 0.3 0.1 0 51;k165 mg10 vc36
Papaya;150;maracuja|frutto della passione|frutta tropicale|litchi;0.6 8.5 8 2 0.2 0 0 55;k190 mg18 vc55
Melone;200;cantalupo|melone bianco;0.8 7.4 7.4 0.8 0.2 0 0.02 65;k333 mg13 vc32
Anguria;300;cocomero;0.5 6 6 0.3 0.1 0 0 72;k160 mg10 vc8
Pesca;150;pesche|percoca|nettarina|nettarine|pesca noce;0.8 7 7 1.7 0.1 0 0 42;k260 mg9 vc6
Albicocche;150;albicocca;0.6 7.5 7.5 1.7 0.1 0 0 34;k320 mg10 vc11 pz45
Prugne;150;prugna|susine|susina;0.6 10 10 1.5 0.1 0 0 39;k190 mg7 vc7 pz50
Cachi;170;caco|kaki|loto;0.6 16 16 2.5 0.3 0 0 50;k170 mg9 vc23
Melograno;100;melagrana|chicchi di melograno;1 15 13 3.5 0.8 0.1 0 35;k250 mg12 vc10
Mandarini;150;mandarino|clementine|clementina|mandarancio;0.8 11 11 1.8 0.2 0 0 43;k190 mg11 vc40 pz70
Pompelmo;200;;0.7 6.5 6.5 1.6 0.1 0 0 25;k180 mg9 vc40
Fragole;150;fragola;0.8 5.5 5.3 2 0.3 0 0 40;k160 mg12 vc57
Mirtilli;125;mirtillo;0.7 11 10 2.6 0.4 0 0 50;k80 mg7 vc12
Limone;15;succo di limone|lime|limoni;0.6 2.5 2.3 1.5 0.2 0 0 25;k140 mg10 vc50
Cocco;40;cocco fresco|cocco grattugiato|cocco rapè;3.5 7 6 9 34 30 0.05 40;k350 mg32 zn1.1
Uva;150;uva bianca|uva nera;0.5 16 16 1.4 0.1 0 0 53;k192 mg8 vc5
Frutta mista;180;frutta|frutto|macedonia|frutta fresca|frutta di stagione;0.7 11.5 11 2 0.2 0 0 48;k190 mg11 vc22
Prugne secche;30;prugna secca|prugne disidratate;2.2 55 38 7.5 0.5 0.1 0 29;k730 mg41 pz8
Uvetta;20;uva passa|mirtilli rossi|cranberry|albicocche secche|fichi secchi|mango disidratato|ananas disidratato|frutta disidratata;2.5 66 60 6 0.5 0.1 0.03 58;fs0.3 k800 mg40
Purea di frutta;100;omogeneizzato di frutta|mousse di frutta|composta di frutta|composta di mele;0.4 14 13 1.5 0.2 0 0 42;fs0.4 k110 mg6 vc8 upf0.3
@secca
Noci;30;gherigli di noci|gherigli|noce;680 15 7 2.6 6.5 65 6.3 0 15;k440 mg158 zn3.1 se5
Mandorle;30;frutta secca mista|mix di frutta secca|mandorle tostate|granella di mandorle|farina di mandorle|mandorla|frutta secca;605 21 11 5 11 51 5 0.05 15;k700 mg250 zn3.2 se4
Noci del Brasile;10;noce del brasile|noci brasiliane;660 14 5 2.3 7.5 66 16 0 15;k660 mg376 zn4 se1900 pz5
Semi;15;;540 24 9 1.3 14 44 6 0.03 15;k720 mg390 zn6 se25
Burro di arachidi;25;crema di arachidi|crema 100% arachidi|crema di anacardi|crema di nocciole 100%|burro d'arachidi|peanut butter|crema di mandorle;610 25 13 6 7 50 9 0.6 15;fs0.4 k650 mg170 zn2.7 upf0.3
Nocciole;30;nocciola;14 6 4 8 64 4.7 0 15;k680 mg163 zn2.5 se2
Pistacchi;30;pistacchio|granella di pistacchio;20 17 8 10 45 5.6 0.02 15;k1025 mg121 zn2.2 se7
Anacardi;30;anacardo;18 27 6 3.3 44 7.8 0.03 25;k660 mg292 zn5.8 se20
Arachidi;30;noccioline|arachidi salate|nocciolina;26 9 4 8.5 49 6.8 0.3 14;k680 mg175 zn3.3 se7
Pinoli;10;pinolo;14 9 3.6 3.7 68 4.9 0 15;k600 mg251 zn6.4
Noci pecan;30;pecan|noci macadamia|macadamia|noci di macadamia;8.5 5 4 9 73 8 0 10;k400 mg121 zn4 se4
Castagne;80;castagna|caldarroste|marroni;3 37 9 6 2 0.4 0.02 54;k450 mg33 vc25 pz10
Semi di chia;15;chia;17 6 0 34 31 3.3 0.04 5;k407 mg335 zn4.6 se55
Semi di lino;10;lino;20 3 1.5 27 42 3.7 0.08 5;k813 mg392 zn4.3 se25
Semi di zucca;15;;30 10 1.4 6 49 8.7 0.02 10;k809 mg592 zn7.8 se9
Semi di girasole;15;;21 12 2.6 8.6 51 4.5 0.02 20;k645 mg325 zn5 se53
Semi di sesamo;10;sesamo;18 11 0.3 12 50 7 0.03 20;k468 mg351 zn7.8 se34
@grassi
Olio d'oliva;10;olio extravergine|olio extravergine d'oliva|olio extravergine di oliva|filo d'olio|olio e.v.o.|olio|olio di oliva|olio evo|evo;884 0 0 0 0 100 14.5 0 0
Burro;10;burro salato|noce di burro|burro fuso;745 0.8 0.7 0.7 0 83 52 0.03 0;vd1.5 dp0.8
Olio di semi;10;olio di girasole|olio di mais|olio di arachidi|olio di semi di girasole;0 0 0 0 100 11 0 0
Olio di cocco;10;;0 0 0 0 100 87 0 0
Margarina;10;;0.5 1 0.5 0 80 25 0.6 0;vd7 upf1
Strutto;10;;0 0 0 0 99 39 0 0
Ghee;10;burro chiarificato;0.3 0 0 0 99 62 0 0;vd1.5
@salse
Maionese;20;aioli|salsa cesar|salsa caesar|dressing|salsa tartara|maionese light|salsa burger|salsa rosa|salsa yogurt;690 1 2 1.5 0 75 7 1.3 30;fs1 upf1
Ketchup;20;ketchup heinz|salsa bbq|salsa barbecue;110 1.2 26 23 0.6 0.1 0 2.2 55;fs0.85 k280 upf1
Pesto;40;pesto di basilico|pesto rosso|pesto alla siciliana|pesto di pistacchio|pesto di rucola|pesto alla genovese;480 5 5 2 2 48 8.5 2.5 25;k200 mg50 zn1 dp3.5 upf0.5
Salsa di soia;15;soy sauce;60 8 6 1.5 0.8 0.1 0 14.5 30;k400 mg45 upf0.5
Sale;1;sale iodato|sale fino|sale grosso|sale marino|sale rosa|sale rosa dell'himalaya|sale da cucina;0 0 0 0 0 0 0 100 0;io1500
Senape;10;mostarda di digione;6 5 3 3 6 0.4 4.5 30;fs0.8 k150 mg48 upf0.4
Tahina;15;tahini|crema di sesamo;20 12 0.5 8 57 8 0.1 20;k450 mg350 zn7 se34
Salsa tonnata;40;;9 3 1 0.2 38 5 1.6 20;k150 mg15 om0.2 se25 upf0.4
Tzatziki;50;;4 4 3.5 0.5 8 3.5 0.8 20;k140 mg11 io15 dp3.5
Salsa piccante;5;tabasco|sriracha|salsa piccante messicana|harissa;1.5 14 12 2 1 0.2 6 40;fs0.8 k200 upf0.5
Salsa teriyaki;25;teriyaki|salsa agrodolce|salsa hoisin;4 26 22 0.3 0.2 0 7 55;fs1 k150 upf0.8
Aceto;10;aceto di mele|aceto di vino;0 0.6 0.4 0 0 0 0.02 0;k40
Aceto balsamico;10;glassa di aceto|glassa di aceto balsamico|balsamico;0.5 25 22 0 0 0 0.1 50;fs0.9 k110
Dado;5;dado da brodo|dado vegetale|brodo granulare;11 14 6 0.5 15 7 48 40;k300 upf1
Brodo;250;brodo vegetale|brodo di carne|brodo di pollo|brodo di dado;1 0.5 0.3 0.1 0.5 0.2 0.8 20;k90 mg5
Dolcificante;1;stevia|eritritolo|aspartame|saccarina|sucralosio;0 0 0 0 0 0 0 0;upf1
Salsa verde;20;bagnetto verde|chimichurri;2.5 4 1 1.8 32 4.5 1.8 25;k220 mg25 vc30
Salsa al formaggio;40;fonduta|fonduta di formaggio|crema di formaggio;11 5 2.5 0.1 24 15.5 1.4 25;k120 mg15 zn1.6 io18 dp11
@dolci
Gelato;120;gelato artigianale|gelato alla crema|gelati|magnum|maxibon|coppetta gelato|coppetta di gelato|cono gelato|gelato confezionato|gelato al cioccolato|gelato alla vaniglia|stecco gelato|coppa gelato|cono|cornetto algida;205 3.8 25 22 0.6 10.5 6.5 0.15 57;fs0.85 k180 mg16 zn0.5 io15 dp3.5 upf0.6
Cornetto;65;cornetto vuoto|cornetto integrale|croissant vuoto|cornetto al cioccolato|cornetto al pistacchio|brioche alla crema|brioche vuota|fagottino|veneziana|girella alla crema|cornetti|brioches|brioche|croissant|cornetto alla nutella|cornetto alla crema|pain au chocolat;410 7.5 47 14 2 21 11 0.8 67;fs0.9 k120 mg18 dp1.5 upf0.8
Biscotti;40;biscotti integrali|pan di stelle|macine|abbracci|digestive|ringo|biscotti al cioccolato|biscotti frollini|biscotto|frollini|oreo|gocciole;480 6.5 67 24 2.8 20 8.5 0.7 65;fs1 k150 mg25 upf1 pz9
Fette biscottate;30;fetta biscottata;405 11 78 7 4 5.5 1.3 1.1 70;fs0.9 k170 mg30 upf0.9 pz9
Nutella;20;crema di nocciole|crema spalmabile;539 6.3 57 56 3.4 31 10.6 0.1 33;fs0.95 k410 mg64 dp2.5 upf1
Marmellata;20;composta|marmellata di fragole|confettura di albicocche|marmellata senza zucchero|confettura;250 0.5 60 58 1.2 0.1 0 0.05 55;fs0.9 k80 upf0.4
Miele;15;sciroppo di agave|sciroppo d'agave|malto|melassa|sciroppo d'acero|sciroppo;310 0.4 80 80 0 0 0 0.01 60;fs1
Zucchero;5;zucchero di canna|bustina di zucchero|zucchero a velo|cucchiaino di zucchero;400 0 100 100 0 0 0 0 65;fs1
Cioccolato fondente;20;cioccolato extra fondente|fondente 70%|fondente 85%|cioccolato fondente 70%|cioccolato fondente 85%|fave di cacao|cacao in polvere|fondente|cacao amaro|cacao;570 8 36 24 11 41 24 0.03 23;fs1 k700 mg220 zn3.2 caf70
Cioccolato al latte;30;cioccolato|cioccolata|kinder|snickers|barretta di cioccolato;540 7.5 57 55 2 31 18.5 0.25 45;fs0.9 k380 mg60 dp5 caf20 upf1
Torta;110;torta di compleanno|dolcetto|dolci|torta alla panna;390 5.5 50 28 1.5 18 8 0.6 65;fs0.95 k130 mg18 dp1.5 upf0.7
Tiramisù;130;tiramisu alle fragole;310 6 29 21 0.6 18.5 11 0.25 55;fs0.9 k140 mg16 dp3.5 caf12 upf0.3
Caramelle;30;liquirizia gommosa|orsetti gommosi|gelatine|caramelle gommose|haribo|marshmallow;345 5 78 50 0 0.2 0 0.1 75;fs1 upf1
Barretta proteica;55;barretta|protein bar;360 33 34 5 8 12 6 0.6 35;fs0.8 k250 mg60 zn1.5 dp25 upf1
Crostata;120;crostata di marmellata|crostata alla marmellata|crostata di frutta;5 56 30 2 15 8 0.35 62;fs0.95 k110 mg13 dp0.6 upf0.4
Panettone;100;panettone artigianale|colomba|colomba pasquale;6.5 53 28 2.5 15 8.5 0.5 62;fs0.8 k180 mg18 vd0.5 dp1 upf0.7
Pandoro;100;;8 50 22 1.7 21 12 0.7 65;fs0.95 k120 mg15 vd0.7 dp1.2 upf0.7
Muffin;80;muffin al cioccolato|muffins|plumcake|plum cake|torta margherita;5.5 50 27 1.6 18 5 0.7 62;fs0.95 k120 mg17 dp1 upf0.8
Pancake;120;pancakes|pancake proteici;7 34 9 1.2 9 3 1 66;fs0.8 k140 mg15 dp2.5 upf0.3 pz40
Crêpe;90;crepes|crepes alla nutella|crespelle dolci;6.5 34 14 1.3 12 5 0.5 60;fs0.7 k150 mg18 dp2 pz90
Waffle;80;waffel|gofri;6.5 45 12 1.6 16 7 0.9 72;fs0.85 k130 mg17 dp1.8 upf0.4
Ciambella;70;donut|donuts|ciambelle|ciambellone|krapfen|bombolone|bomboloni|graffa|graffe|frittella|frittelle;6 47 17 1.6 20 7 0.7 70;fs0.95 k100 mg16 dp1.2 upf0.6
Cannolo siciliano;100;cannolo|cannoli|cannoli siciliani;7.5 38 24 1.2 17 8.5 0.3 58;fs0.85 k130 mg18 dp4
Cassata;120;cassata siciliana;6 52 45 1 13 6.5 0.2 60;fs0.93 k120 mg15 dp3.5
Sfogliatella;110;sfogliatelle|sfogliatella riccia|sfogliatella frolla;7 46 18 1.6 16 8 0.5 63;fs0.9 k120 mg17 dp2.5
Babà;90;baba al rum;5 42 27 1 9 4.5 0.4 65;fs0.97 k80 mg10 dp0.8 alc5
Zeppola;110;zeppole|zeppola di san giuseppe;6 36 17 1 19 7 0.5 63;fs0.9 k120 mg14 dp1.8
Chiacchiere;50;bugie|crostoli|cenci|galani|castagnole|struffoli;7 58 20 1.7 23 5 0.4 65;fs0.97 k100 mg15 upf0.2
Pastiera;140;pastiera napoletana;7 43 26 1.7 13 6 0.3 58;fs0.85 k140 mg20 dp3
Millefoglie;120;torta millefoglie|diplomatico;5 38 19 1 20 10.5 0.6 60;fs0.9 k110 mg12 dp1.8 upf0.4
Profiteroles;130;profiterole|bignè|bignè alla crema|eclair;6 30 20 0.8 20 11 0.3 52;fs0.9 k150 mg18 dp3 caf5
Panna cotta;120;;3 19 18 0.1 20 13 0.1 50;fs0.8 k130 mg9 dp2.5
Cheesecake;130;cheese cake|torta di formaggio;6 28 20 0.5 23 13 0.6 50;fs0.85 k110 mg11 dp4.5 upf0.4
Crème caramel;120;crema catalana|creme brulee|crema pasticcera|zabaione|budino alla vaniglia;4.5 21 19 0.1 7 3.8 0.15 52;fs0.8 k130 mg11 dp2.5
Budino al cioccolato;125;budino|mousse al cioccolato|dessert al cucchiaio;3.8 20 17 1 7 4.3 0.15 48;fs0.75 k190 mg25 dp3 caf4 upf0.7
Torrone;30;croccante|croccante di mandorle;10 52 50 4 26 3 0.05 55;fs0.97 k350 mg100 zn1.4 pz30
Cantucci;40;cantuccini|ricciarelli|amaretti;9 62 38 3.5 17 2 0.3 60;fs0.98 k230 mg65 zn1 pz9
Savoiardi;30;savoiardo|biscotti savoiardi|biscotti secchi|oro saiwa;8 74 34 1.3 6.5 2 0.4 72;fs1 k130 mg14 upf0.7 pz9
Meringhe;20;meringa;5 91 91 0 0.1 0 0.2 70;fs1 k60 pz10
Wafer;40;wafers|loacker;6 60 35 2.5 26 16 0.3 62;fs1 k220 mg40 dp2 upf1 pz9
Merendina;40;merendine|merenda confezionata|kinder brioss|kinder fetta al latte|buondi|flauti|camille|tegolino|saccottino|girella;5.5 52 30 1.5 18 8.5 0.5 66;fs0.95 k140 mg18 dp1.5 upf1 pz38
Brownie;60;brownies;6 47 36 3 25 9 0.4 52;fs0.97 k260 mg60 zn1 caf15 upf0.4
Cookies;40;cookie|biscotti con gocce di cioccolato;5.5 62 34 2.5 24 11 0.7 60;fs0.98 k180 mg35 caf6 upf0.9 pz20
Macaron;30;macarons;8 55 50 3 18 5 0.1 55;fs0.98 k250 mg70 pz15
Maritozzo;120;maritozzo con la panna|maritozzi;6 36 14 1.3 19 11 0.4 64;fs0.8 k110 mg14 dp2
Torta al cioccolato;110;torta caprese|torta sacher|sacher|tenerina|torta tenerina|torta al cacao;6.5 42 32 2.5 23 10 0.4 50;fs0.96 k260 mg60 zn1 caf12
Torta di mele;130;strudel|strudel di mele|apple pie;4 37 21 1.8 10 4 0.4 58;fs0.65 k120 mg10 vc2
Torta paradiso;80;torta allo yogurt|torta della nonna|torta di carote|pan di spagna|sbrisolona;6.5 50 27 1.4 17 6 0.4 62;fs0.93 k120 mg17 dp1
Salame di cioccolato;60;;6.5 50 33 3 25 14 0.3 55;fs0.95 k280 mg50 dp1 caf12
Semifreddo;110;semifreddo al torroncino|zuccotto|affogato al caffè;4.5 26 24 0.5 18 10.5 0.12 52;fs0.85 k150 mg14 dp3
Sorbetto;120;sorbetti|gelato alla frutta|gelato al limone;0.6 28 26 0.8 0.3 0.1 0.03 60;fs0.95 k90 mg6 vc10
Ghiacciolo;80;ghiaccioli|granita|granita siciliana|granita al limone|granita alla mandorla;0.2 20 19 0.1 0 0 0.02 65;fs1 k20 upf0.6
Cioccolato bianco;25;;8 58 58 0 32 19 0.25 44;fs0.85 k350 mg26 dp7 upf1
Cioccolatini;25;cioccolatino|ferrero rocher|baci perugina|bacio perugina|praline|gianduiotto|gianduiotti|ovetto kinder|uovo di pasqua;8 48 46 3 38 15 0.15 45;fs0.95 k420 mg75 dp2.5 caf15 upf0.9 pz12
Barretta al cioccolato;45;barretta kinder|kinder bueno|mars|twix|bounty|kitkat|kit kat|duplo;6.5 56 48 1.5 28 15 0.35 55;fs0.95 k260 mg40 dp3.5 caf8 upf1
Barretta ai cereali;25;barretta di cereali|barrette ai cereali|barretta energetica;6 68 32 4 11 4 0.4 65;fs0.95 k200 mg50 upf1 pz25
Gomme da masticare;3;gomma da masticare|chewing gum|mentine|caramella balsamica;0 60 0 2 0.3 0.1 0 20;upf1 pz2
Marron glacé;30;crema di marroni;1.5 72 60 3 0.8 0.1 0.03 60;fs0.9 k180 mg15
Pan di zenzero;40;panpepato|panforte|pampepato;6 65 45 3.5 13 2 0.2 60;fs0.9 k300 mg70
Crema al cioccolato;20;crema di pistacchio|crema al pistacchio|crema pan di stelle|crema al gianduia|crema novi;7 52 50 3 34 9 0.15 40;fs0.95 k350 mg60 dp3 upf0.9
@bevande
Caffè;30;caffe normale|caffe ristretto|espressi|caffettino|tazza di caffe|caffe nero|tazzina di caffe|caffe freddo|caffe shakerato|cafe|espresso|caffe espresso|moka|caffe amaro;2 0.1 0 0 0 0 0 0 0;k115 mg80 caf215
Caffè americano;240;americano|cold brew|caffe filtro|caffe lungo;2 0.1 0 0 0 0 0 0 0;k50 mg3 caf40
Cappuccino;170;cappuccio|cappuccino di soia|cappuccino con latte di avena|caffellatte|caffe latte|flat white;45 2.8 4 4 0 2.2 1.4 0.08 31;k150 mg14 zn0.3 io12 dp2.8 caf38
Decaffeinato;30;caffe decaffeinato|dek|deca;2 0.1 0 0 0 0 0 0 0;k80 caf5
Tè;220;the|te bianco|tazza di te|te alla menta|te verde senza zucchero|earl grey|kombucha|te verde|te nero;1 0 0 0 0 0 0 0 0;k20 caf16
Tè freddo;330;the freddo|estathe;35 0 8.5 8.5 0 0 0 0.01 63;fs1 caf6 upf1
Energy drink;250;red bull|redbull|monster;45 0.2 11 11 0 0 0 0.15 68;fs1 caf32 upf1
Cola;330;coca cola classica|schweppes|7up|seven up|fanta|aranciata san pellegrino|bibite|bibita zuccherata|oransoda|lemonsoda|coca cola|coca-cola|coca|pepsi|sprite|bibita|aranciata|bibita gassata;42 0 10.6 10.6 0 0 0 0.01 63;fs1 caf8 upf1
Cola zero;330;coca light|coca cola light|sprite zero|fanta zero|pepsi zero|bibite zero|diet coke|coca zero|coca cola zero|pepsi max|bibita zero|coca cola senza zucchero|coca senza zucchero|cola senza zucchero|pepsi senza zucchero;0.3 0 0 0 0 0 0 0.03 0;caf9 upf1
Succo di frutta;200;succo di mela|succo alla pesca|succo di ananas|succo all'albicocca|succo di pera|nettare di frutta|succo di mirtillo|succo;46 0.4 10.8 10 0.3 0.1 0 0.01 52;fs1 k150 mg9 vc25 upf0.3
Acqua;250;acqua frizzante|acqua naturale|acqua gassata|acqua e limone|acqua minerale;0 0 0 0 0 0 0 0.01 0;mg2
Caffè macchiato;45;espresso macchiato|marocchino;1.2 1.6 1.6 0 1 0.6 0.03 31;k120 mg55 io4 dp1.2 caf145
Caffè al ginseng;60;ginseng|caffe ginseng;1 9 7 0 1.5 1.3 0.1 60;fs0.9 k80 caf60 upf0.9
Caffè d'orzo;60;orzo in tazza|orzo solubile;0.2 0.8 0.2 0 0 0 0 40;k40
Tisana;250;camomilla|infuso|tisane|tisana ai frutti|rooibos|karkade;0 0.1 0 0 0 0 0 0;k10
Cioccolata calda;200;cioccolata in tazza|nesquik|latte e cacao|latte e nesquik|latte con nesquik|latte al cioccolato|latte con cacao;3.8 15 13 1 4 2.4 0.12 45;fs0.6 k210 mg27 dp3.2 caf4 upf0.4
Tè matcha;200;matcha|matcha latte;0.2 0 0 0.1 0 0 0 0;k25 mg3 caf30
Tè alla pesca;330;te al limone|te freddo alla pesca|te freddo al limone;0 7 7 0 0 0 0.01 60;fs1 caf6 upf1
Latte macchiato;250;latte e caffe|caffelatte;3 4.6 4.6 0 2.8 1.8 0.09 31;k150 mg13 zn0.4 io13 dp3 caf26
Frappè;300;milkshake|frullato di latte;3.5 17 16 0.3 4.5 2.8 0.12 45;fs0.6 k170 mg14 io14 dp3.3 upf0.4
Frullato di frutta;300;frullato|frullati|smoothie|smoothie bowl|centrifugato|centrifuga|estratto|estratto di frutta;1.2 12 11 1.2 0.6 0.3 0.02 45;fs0.6 k190 mg14 vc18 dp0.5
Spremuta d'arancia;200;spremuta|spremuta di arancia|succo d'arancia|succo di arancia|spremuta di pompelmo;0.7 9 8.5 0.3 0.1 0 0 46;fs1 k190 mg11 vc45
Succo di pomodoro;200;succo ace;0.8 5 4 0.6 0.1 0 0.4 40;fs0.5 k230 mg11 vc16
Acqua di cocco;330;;0.3 4.5 4 0.2 0.1 0.1 0.1 50;fs0.8 k220 mg15 vc2
Acqua tonica;200;tonica|chinotto|gassosa|limonata|cedrata|crodino|sanbitter|bitter analcolico;0 8.8 8.8 0 0 0 0.01 63;fs1 upf1
Bibita isotonica;500;gatorade|powerade|bevanda isotonica|sali minerali|integratore di sali;0 5.5 5.5 0 0 0 0.12 70;fs1 k12 upf1
Energy drink zero;250;energy drink senza zucchero|red bull zero|red bull senza zucchero|monster zero|monster ultra|pre workout;0.2 0.8 0 0 0 0 0.18 0;caf32 upf1
@alcolici
Vino;125;bicchiere di vino|vino rosato|rosato|lambrusco|chianti|barolo|primitivo|vermentino|pinot grigio|bicchiere di rosso|bicchiere di bianco|calici di vino|vini|vino rosso|vino bianco|calice di vino;83 0.1 2.5 0.6 0 0 0 0 30;k110 mg10 alc9.8
Birra;330;birra media|birra piccola|birra chiara|birra bionda|birra in bottiglia|birra alla spina|lager|birretta|media chiara|birre|pinta;43 0.5 3.5 0.3 0 0 0 0.01 70;k30 mg6 alc3.9
Cocktail;200;cocktails|aperitivo alcolico|drinks|drink|long drink|moscow mule;115 0 9.5 9 0 0 0 0.01 60;fs1 k20 vc2 alc9
Superalcolico;40;amaro del capo|jagermeister|cognac|brandy|sake|soju|assenzio|digestivo|montenegro|grappino|cicchetto|vodka|whisky|whiskey|rum|gin|grappa|amaro|shot|shottino|tequila;235 0 2 2 0 0 0 0 40;fs1 alc32
Prosecco;120;spumante|champagne|franciacorta|spumante brut|bollicine|flute di prosecco;0.2 1.5 1 0 0 0 0 15;fs1 k70 mg8 alc8.8
Spumante dolce;120;moscato|asti spumante|brachetto|lambrusco dolce;0.2 9 9 0 0 0 0 40;fs1 k90 mg8 alc5.8
Vino passito;60;passito|vin santo|porto|marsala|zibibbo|vino liquoroso|marsala all'uovo;0.2 12 12 0 0 0 0 40;fs1 k100 mg9 alc13
Spritz;200;aperol spritz|campari spritz|aperol|hugo|select spritz;0 9 8.5 0 0 0 0.01 55;fs1 k25 alc7
Gin tonic;220;gin lemon|vodka tonic|vodka lemon|rum e cola|cuba libre|vodka red bull|jagerbomb;0 7 7 0 0 0 0.01 60;fs1 alc7.5 upf0.5
Negroni;100;negroni sbagliato|manhattan|old fashioned|martini cocktail|dry martini|martini;0 11 11 0 0 0 0.01 45;fs1 alc22
Mojito;250;daiquiri|margarita cocktail|caipirinha|caipiroska|piña colada|long island;0.1 10 9.5 0.1 0 0 0.01 60;fs1 k20 vc5 alc8.5
Birra doppio malto;330;birra ipa|ipa|birra artigianale|birra rossa|birra weiss|birra ambrata|birra scura|guinness;0.6 4.5 0.6 0 0 0 0.01 70;k45 mg8 alc5.8
Birra analcolica;330;birra zero|birra senza alcol|birra 0.0;0.4 5 1.8 0 0 0 0.01 70;fs0.8 k35 mg7 alc0.3 upf0.3
Sangria;200;vin brule|punch;0.2 9 8.5 0 0 0 0.01 50;fs0.95 k90 mg8 vc3 alc7
Vermouth;60;vermut|campari|aperitivo;0 16 16 0 0 0 0.01 45;fs1 alc14
Liquore dolce;40;limoncello|baileys|sambuca|amaretto di saronno|mirto|crema di whisky|nocino|liquore|maraschino;0.2 28 28 0 1 0.6 0.02 50;fs1 alc22
Sidro;330;cider;0 4.5 4 0 0 0 0.01 45;fs0.8 k70 alc3.7
@primi
Pasta alla carbonara;300;carbonara|spaghetti alla carbonara|rigatoni alla carbonara;225 9.5 23 0.9 1 10.5 4 1 50;k95 mg20 zn1.2 vd0.4 io10 se20 dp2 upf0.1 resa3.2
Pasta all'amatriciana;300;amatriciana;190 7 25 2 1.5 7 2.8 1 50;k130 mg20 zn1 se16 dp2 upf0.1 resa3.2
Pasta al pomodoro;300;spaghetti al pomodoro|pasta al sugo|penne all'arrabbiata;135 4.5 24 2.5 1.8 2.5 0.5 0.6 48;k150 mg19 zn0.5 vc5 se14 resa3.2
Pasta al ragù;320;ragu|bolognese|tagliatelle al ragu|spaghetti alla bolognese;160 8 21 2 1.6 5 1.7 0.7 48;k200 mg21 zn1.4 se16 resa3.2
Lasagne;300;lasagna|pasta al forno;165 8.5 14 2.8 1.2 8.5 4 1 47;k190 mg19 zn1.4 io10 se11 dp3.5 upf0.1
Risotto;320;risotto ai funghi|risotto alla milanese|risotto allo zafferano;150 3.5 23 0.6 0.6 4.8 2.7 0.9 65;k70 mg11 zn0.6 io5 se5 dp1.2 resa3.2
@pizza
Pizza margherita;350;pizza|margherita|trancio di pizza;250 10 33 3 2.2 8.5 4 1.4 66;k170 mg20 zn1.3 vc3 io10 se18 dp5
Pizza con salumi;380;pizza diavola|pizza al salame|pizza salame|pizza capricciosa|pizza wurstel|pizza quattro formaggi|pizza prosciutto;270 12 30 2.6 2 11.5 5 1.9 65;k190 mg21 zn1.7 io10 se18 dp5 upf0.3
@panini
Panino con hamburger;230;hamburger|cheeseburger|burger|big mac|smash burger|mcdonald|mcdonald's|mc donald|burger king;260 13.5 21 4.5 1.4 13.5 5 1.2 62;fs0.8 k200 mg20 zn2.4 se16 io8 dp2.5 upf0.85
Kebab;350;kebap|panino kebab|piadina kebab|doner;215 12 20 2.5 1.5 9.5 3 1.4 62;fs0.3 k220 mg22 zn1.8 se14 vc4 upf0.7
Panino farcito;200;tramezzino|sandwich|club sandwich|panino al prosciutto|panino con prosciutto|panino con salame;255 12 30 2.5 2 9.5 3.5 1.9 68;k180 mg20 zn1.3 se16 dp2 upf0.6
Fast food menu;700;menu fast food|menu mcdonald|menu big mac|menu burger king|fast food|kfc;165 5.6 21 6.2 1.2 6.7 2 0.6 66;fs0.95 k180 mg15 zn0.9 se7 vc2 dp0.8 caf4 upf0.95
@etnico
Sushi;280;nigiri|uramaki|hosomaki|maki|temaki|sashimi e riso;155 6.5 26 4 0.8 2.6 0.5 1.1 60;fs0.8 k120 mg15 zn0.4 om0.35 vd1.5 io60 se13 pz28
Sashimi;150;tartare di salmone|tartare di tonno|carpaccio di pesce;155 22 0.2 0 0 7 1.4 0.2 0;k400 mg32 zn0.5 om1.2 vd7 io15 se45
Poke;420;poke bowl|poke salmone;150 7 19 3 1.8 5 0.9 0.7 60;fs0.4 k230 mg25 zn0.5 om0.35 vd2 vc8 io10 se13
Ramen;550;noodles in brodo|udon;90 4.8 11 1 0.7 3 1 1.1 52;k90 mg10 zn0.5 io15 se8 upf0.4
Noodles istantanei;350;noodles|instant noodles|cup noodles|cinese;115 2.8 15.5 0.7 0.8 4.6 2.1 1.1 56;k60 mg9 zn0.3 upf0.9
Insalatona proteica;350;insalatona;115 8 4 2 1.6 7.5 2.5 0.7 25;k230 mg20 zn0.8 vc10 io6 se8 dp2.5
`;
