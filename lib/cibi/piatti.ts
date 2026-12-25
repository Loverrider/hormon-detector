/**
 * Piatti composti: i valori si calcolano dagli ingredienti, non si scrivono a mano.
 *
 *   Nome;porzione nel piatto g;altri|nomi;regione;Ingrediente grammi, …  (a crudo, per una porzione)
 */
export const PIATTI = `
@primi
Pasta aglio olio e peperoncino;270;aglio e olio|aglio olio e peperoncino|spaghetti aglio olio e peperoncino|pasta aglio e olio|spaghetti aglio e olio;Campania;Pasta 100, Olio d'oliva 18, Aglio 4, Sale 1.2
Cacio e pepe;270;pasta cacio e pepe|spaghetti cacio e pepe|tonnarelli cacio e pepe;Lazio;Pasta 100, Pecorino 45, Sale 0.6
Pasta alla gricia;270;gricia|rigatoni alla gricia;Lazio;Pasta 100, Guanciale 35, Pecorino 30, Sale 0.6
Pasta alla norma;330;norma|rigatoni alla norma|pasta con le melanzane;Sicilia;Pasta 90, Melanzane 100, Pomodori 110, Ricotta salata 20, Olio d'oliva 15, Sale 1
Pasta con le sarde;320;bucatini con le sarde;Sicilia;Pasta 90, Sardine 80, Finocchi 50, Uvetta 8, Pinoli 6, Olio d'oliva 12, Sale 1
Pasta al pesto;270;trofie al pesto|linguine al pesto|spaghetti al pesto|trenette al pesto|trofie pesto patate e fagiolini|trofie al pesto con patate e fagiolini|trenette al pesto con patate e fagiolini;Liguria;Pasta 90, Pesto 45, Parmigiano 5, Sale 0.8
Pasta alla genovese;340;genovese|ziti alla genovese;Campania;Pasta 90, Cipolla 180, Manzo magro 60, Olio d'oliva 10, Parmigiano 10, Vino 20, Sale 1
Pasta alla puttanesca;310;puttanesca|spaghetti alla puttanesca;Campania;Pasta 90, Pomodori 120, Olive 20, Capperi 6, Acciughe sott'olio 8, Olio d'oliva 12, Sale 0.6
Pasta alla sorrentina;340;gnocchi alla sorrentina|sorrentina;Campania;Gnocchi 180, Pomodori 110, Mozzarella 50, Parmigiano 8, Olio d'oliva 8, Sale 0.8
Pasta patate e provola;360;pasta e patate|pasta patate e provola affumicata|pasta e patate con provola;Campania;Pasta 70, Patate 150, Scamorza 35, Olio d'oliva 10, Sedano 10, Sale 1.2
Pasta e fagioli;350;pasta fagioli|pasta fagioli e cozze;Veneto;Pasta 50, Fagioli 130, Olio d'oliva 10, Carote 15, Cipolla 15, Sale 1.2
Pasta e ceci;350;pasta ceci;Lazio;Pasta 50, Ceci 130, Olio d'oliva 10, Pomodori 20, Sale 1.2
Pasta e lenticchie;350;pasta lenticchie;Campania;Pasta 50, Lenticchie 130, Olio d'oliva 10, Pomodori 20, Sale 1.2
Pasta e piselli;330;pasta piselli;Campania;Pasta 70, Piselli 110, Olio d'oliva 10, Cipolla 15, Pancetta 10, Sale 1
Pasta con le vongole;320;spaghetti alle vongole|linguine alle vongole|spaghetti con le vongole;Campania;Pasta 100, Cozze e vongole 100, Olio d'oliva 15, Vino 10, Sale 0.6
Pasta allo scoglio;350;spaghetti allo scoglio|linguine allo scoglio|pasta ai frutti di mare|pasta con frutti di mare|spaghetti ai frutti di mare;;Pasta 90, Cozze e vongole 60, Gamberi 40, Calamari 40, Pomodori 50, Olio d'oliva 14, Sale 0.8
Pasta al salmone;300;penne al salmone|farfalle al salmone|pasta panna e salmone|tagliatelle al salmone;;Pasta 90, Salmone affumicato 45, Panna 50, Olio d'oliva 5, Sale 0.6
Pasta al tonno;300;spaghetti al tonno|pasta tonno|pasta col tonno|pasta con il tonno;;Pasta 90, Tonno in scatola 60, Pomodori 80, Olio d'oliva 10, Sale 0.8
Pasta con salsiccia;310;pasta alla norcina|norcina|pasta salsiccia e panna|orecchiette salsiccia;Umbria;Pasta 90, Salsiccia 60, Panna 35, Pecorino 10, Olio d'oliva 6, Sale 0.6
Pasta alla boscaiola;320;boscaiola|penne alla boscaiola;Toscana;Pasta 90, Funghi 70, Pancetta 20, Panna 30, Pomodori 40, Olio d'oliva 6, Sale 0.8
Pasta alla papalina;310;papalina|pasta panna e prosciutto|pasta prosciutto e panna|tortellini panna e prosciutto;Lazio;Pasta all'uovo 90, Prosciutto cotto 40, Panna 45, Uova 25, Parmigiano 12, Sale 0.5
Pasta alla vodka;300;penne alla vodka|pennette alla vodka;;Pasta 90, Panna 45, Pomodori 60, Pancetta 20, Superalcolico 4, Sale 0.8
Pasta ai funghi;300;tagliatelle ai funghi|pappardelle ai funghi|tagliatelle ai funghi porcini|pasta ai porcini;;Pasta all'uovo 90, Funghi 110, Olio d'oliva 12, Parmigiano 8, Sale 1
Pappardelle al cinghiale;340;pappardelle al ragù di cinghiale|pasta al cinghiale;Toscana;Pasta all'uovo 90, Selvaggina 80, Pomodori 70, Vino 20, Olio d'oliva 10, Sale 1
Pasta ai quattro formaggi;300;pasta ai 4 formaggi|penne ai quattro formaggi|gnocchi ai quattro formaggi|pasta quattro formaggi;;Pasta 90, Gorgonzola 20, Taleggio 20, Emmental 15, Parmigiano 15, Panna 25, Sale 0.4
Mac and cheese;300;maccheroni al formaggio|macaroni and cheese|pasta al formaggio;;Pasta 80, Formaggio stagionato 50, Latte intero 80, Burro 10, Sale 0.8
Orecchiette alle cime di rapa;320;orecchiette cime di rapa|orecchiette con cime di rapa|orecchiette broccoli|pasta con le cime di rapa|pasta con i broccoli|pasta e broccoli;Puglia;Pasta 90, Cime di rapa 150, Acciughe sott'olio 6, Olio d'oliva 15, Sale 0.8
Pasta con le zucchine;320;spaghetti alla nerano|nerano|pasta zucchine|pasta alla nerano;Campania;Pasta 90, Zucchine 140, Formaggio stagionato 25, Olio d'oliva 15, Sale 1
Pasta al limone;290;spaghetti al limone;Campania;Pasta 95, Limone 20, Burro 12, Parmigiano 12, Olio d'oliva 6, Sale 1
Pasta burro e parmigiano;270;pasta al burro|fettuccine alfredo|fettuccine all'alfredo|pasta burro e salvia|pasta in bianco con parmigiano|pasta all'alfredo;Lazio;Pasta 95, Burro 18, Parmigiano 20, Sale 0.8
Pasta all'arrabbiata;310;arrabbiata;Lazio;Pasta 95, Pomodori 130, Olio d'oliva 13, Aglio 3, Sale 1.1
Pasta fredda;320;insalata di pasta|pasta fredda pomodoro e mozzarella;;Pasta 80, Pomodori 70, Mozzarella 40, Olive 15, Tonno in scatola 25, Mais 15, Olio d'oliva 10, Sale 0.8
Pasta alla checca;310;pasta pomodorini e basilico|pasta alla crudaiola;Lazio;Pasta 90, Pomodori 120, Mozzarella 35, Olio d'oliva 13, Sale 1
Pasta con ricotta;300;pasta ricotta e spinaci|pasta alla ricotta|pasta e ricotta;;Pasta 90, Ricotta 80, Spinaci 50, Parmigiano 8, Olio d'oliva 6, Sale 1
Pasta con gamberi e zucchine;320;pasta gamberi e zucchine|pasta zucchine e gamberetti|linguine ai gamberi;;Pasta 90, Gamberi 70, Zucchine 80, Olio d'oliva 13, Sale 1
Spaghetti all'astice;350;linguine all'astice|pasta all'astice|pasta all'aragosta;Sardegna;Pasta 95, Astice e crostacei 100, Pomodori 80, Olio d'oliva 14, Sale 1
Spaghetti alla bottarga;270;pasta alla bottarga|spaghetti con la bottarga;Sardegna;Pasta 100, Bottarga 12, Olio d'oliva 16, Sale 0.6
Spaghetti al nero di seppia;310;linguine al nero di seppia|pasta al nero di seppia;Veneto;Pasta 90, Calamari 90, Pomodori 30, Olio d'oliva 12, Sale 1
Spaghetti con polpette;400;pasta con le polpette;Abruzzo;Pasta 90, Macinato di manzo 90, Pomodori 130, Parmigiano 10, Olio d'oliva 10, Sale 1.4
Bigoli in salsa;300;bigoli con le sarde;Veneto;Pasta integrale 100, Acciughe sott'olio 15, Cipolla 60, Olio d'oliva 14, Sale 0.2
Pizzoccheri;350;pizzoccheri della valtellina;Lombardia;Pasta di farro 80, Patate 60, Cavolo 60, Taleggio 45, Burro 18, Parmigiano 10, Sale 0.8
Malloreddus alla campidanese;330;gnocchetti sardi alla campidanese|gnocchetti sardi;Sardegna;Pasta 95, Salsiccia 60, Pomodori 110, Pecorino 12, Olio d'oliva 6, Sale 0.7
Timballo di pasta;320;timballo|pasta al forno siciliana|anelletti al forno|sformato di pasta;Sicilia;Pasta 75, Macinato di manzo 50, Pomodori 90, Melanzane 40, Scamorza 35, Piselli 20, Olio d'oliva 8, Sale 1
Lasagne al pesto;300;lasagna al pesto;Liguria;Pasta all'uovo 65, Pesto 35, Besciamella 110, Parmigiano 12, Mozzarella 25, Sale 0.4
Lasagne vegetariane;320;lasagna vegetariana|lasagne alle verdure|lasagne ai funghi;;Pasta all'uovo 65, Verdure miste 120, Besciamella 90, Mozzarella 35, Parmigiano 10, Olio d'oliva 5, Sale 0.7
Vincisgrassi;320;;Marche;Pasta all'uovo 65, Macinato di manzo 70, Pomodori 60, Besciamella 80, Parmigiano 12, Sale 0.8
Cannelloni ricotta e spinaci;300;cannelloni di magro|cannelloni;Emilia-Romagna;Pasta all'uovo 55, Ricotta 80, Spinaci 70, Besciamella 60, Pomodori 40, Parmigiano 10, Sale 0.8
Crespelle ripiene;260;crespelle|crespelle alla fiorentina|crespelle ricotta e spinaci;Toscana;Farina bianca 40, Uova 30, Latte intero 70, Ricotta 60, Spinaci 50, Besciamella 40, Burro 5, Sale 0.8
Tortellini in brodo;350;cappelletti in brodo|anolini in brodo|agnolini in brodo;Emilia-Romagna;Tortellini 110, Brodo 240, Parmigiano 8
Tortellini alla panna;290;tortellini panna|tortelloni burro e salvia|ravioli burro e salvia|tortelli burro e salvia;Emilia-Romagna;Tortellini 140, Panna 60, Parmigiano 10, Sale 0.6
Tortelli di zucca;270;ravioli di zucca|tortelli mantovani|cappellacci di zucca;Lombardia;Pasta all'uovo 70, Zucca 110, Parmigiano 15, Biscotti 6, Burro 14, Sale 0.6
Ravioli al pomodoro;300;ravioli al sugo|ravioli al ragù;;Ravioli 160, Pomodori 110, Olio d'oliva 8, Parmigiano 8, Sale 0.6
Agnolotti del plin;260;agnolotti al sugo d'arrosto|plin;Piemonte;Tortellini 140, Manzo magro 30, Burro 12, Parmigiano 8, Sale 0.4
Tajarin al tartufo;260;tagliatelle al tartufo|pasta al tartufo|tagliolini al tartufo;Piemonte;Pasta all'uovo 95, Burro 20, Tartufo 8, Parmigiano 12, Sale 0.8
Gnocchi al pomodoro;320;gnocchi al sugo|gnocchi pomodoro e basilico;;Gnocchi 200, Pomodori 110, Olio d'oliva 9, Parmigiano 6, Sale 0.6
Gnocchi al ragù;340;gnocchi al ragu bolognese;Emilia-Romagna;Gnocchi 200, Macinato di manzo 45, Pomodori 80, Olio d'oliva 7, Parmigiano 8, Sale 0.6
Gnocchi burro e salvia;250;gnocchi al burro|gnocchi speck e noci;Trentino-Alto Adige;Gnocchi 210, Burro 20, Parmigiano 12, Sale 0.4
Canederli in brodo;380;canederli allo speck|knodel in brodo;Trentino-Alto Adige;Pane bianco 80, Speck 25, Uova 30, Latte intero 40, Brodo 220, Parmigiano 6
Spätzle panna e speck;270;spatzle agli spinaci;Trentino-Alto Adige;Spätzle 180, Speck 25, Panna 45, Sale 0.2
Passatelli in brodo;350;passatelli;Emilia-Romagna;Pane bianco 40, Parmigiano 35, Uova 45, Brodo 240
Culurgiones al pomodoro;300;culurgiones al sugo;Sardegna;Tortellini 160, Pomodori 100, Pecorino 12, Olio d'oliva 6, Sale 0.4
Fregola con arselle;340;fregola alle vongole|fregola ai frutti di mare;Sardegna;Pasta 85, Cozze e vongole 110, Pomodori 40, Olio d'oliva 13, Sale 0.7
Risotto ai frutti di mare;340;risotto alla pescatora|risotto al nero di seppia|risotto agli scampi;Veneto;Riso bianco 85, Cozze e vongole 50, Gamberi 35, Calamari 35, Olio d'oliva 12, Vino 15, Sale 1
Risotto alla zucca;330;risotto zucca|risotto zucca e gorgonzola;Lombardia;Riso bianco 85, Zucca 120, Burro 12, Parmigiano 15, Cipolla 10, Sale 1
Risotto agli asparagi;320;risotto asparagi|risotto primavera|risotto alle verdure|risotto ai carciofi;Veneto;Riso bianco 85, Asparagi 100, Burro 12, Parmigiano 15, Cipolla 10, Sale 1
Risotto al radicchio;320;risotto radicchio e speck|risotto radicchio;Veneto;Riso bianco 85, Cicoria 80, Burro 12, Parmigiano 15, Vino 15, Sale 1
Risotto salsiccia;330;risotto alla salsiccia|risotto alla monzese;Lombardia;Riso bianco 85, Salsiccia 50, Burro 8, Parmigiano 12, Vino 15, Sale 0.6
Risotto al salmone;320;;;Riso bianco 85, Salmone affumicato 40, Panna 25, Burro 6, Sale 0.6
Risotto al tartufo;310;risotto allo champagne|risotto al barolo;Piemonte;Riso bianco 85, Tartufo 6, Burro 15, Parmigiano 18, Vino 15, Sale 1
Risotto ai quattro formaggi;320;risotto al gorgonzola|risotto taleggio e pere;Lombardia;Riso bianco 85, Gorgonzola 20, Taleggio 15, Parmigiano 15, Burro 6, Sale 0.7
Risi e bisi;340;riso e piselli;Veneto;Riso bianco 70, Piselli 100, Pancetta 15, Burro 8, Parmigiano 10, Sale 1
Riso e lenticchie;340;riso e ceci|riso e fagioli;;Riso bianco 60, Lenticchie 130, Olio d'oliva 10, Cipolla 10, Sale 1
Insalata di riso;320;riso freddo;;Riso bianco 70, Tonno in scatola 35, Uova 25, Würstel 20, Olive 12, Mais 20, Sottaceti 25, Emmental 15, Olio d'oliva 8, Sale 0.6
Insalata di farro;320;insalata d'orzo|orzotto|insalata di orzo;;Farro 70, Pomodori 60, Zucchine 50, Mozzarella 35, Olio d'oliva 10, Sale 1
Insalata di quinoa;300;quinoa con verdure|insalata di couscous|couscous di verdure|couscous con verdure;;Quinoa 60, Verdure miste 110, Ceci 40, Olio d'oliva 10, Sale 0.9
Cous cous alla trapanese;400;couscous alla trapanese|cous cous di pesce|couscous di pesce;Sicilia;Couscous 80, Orata o branzino 80, Gamberi 30, Pomodori 50, Olio d'oliva 10, Sale 1.1
Riso patate e cozze;380;tiella barese|patate riso e cozze;Puglia;Riso bianco 50, Patate 130, Cozze e vongole 80, Pomodori 50, Pecorino 10, Olio d'oliva 12, Sale 1
Riso alla cantonese;300;riso cantonese|riso saltato;;Riso bianco 80, Piselli 30, Prosciutto cotto 30, Uova 35, Olio di semi 10, Salsa di soia 6, Sale 0.4
Polenta e funghi;330;polenta con funghi|polenta ai funghi;Trentino-Alto Adige;Polenta 220, Funghi 100, Olio d'oliva 10, Sale 0.6
Polenta e salsiccia;350;polenta con salsiccia|polenta e spuntature|polenta e osei;Lombardia;Polenta 220, Salsiccia 90, Pomodori 50, Sale 0.2
Polenta concia;300;polenta uncia|polenta e formaggio|polenta e gorgonzola|polenta taragna con formaggio;Valle d'Aosta;Polenta 220, Taleggio 50, Burro 15, Parmigiano 10
@minestre
Ribollita;380;pappa al pomodoro|acquacotta;Toscana;Cavolo nero 70, Fagioli 90, Pane di semola 50, Carote 25, Patate 40, Pomodori 40, Olio d'oliva 14, Sale 1.4
Zuppa di legumi;350;zuppa di farro e legumi|zuppa di farro|zuppa di cereali|zuppa di fagioli|zuppa di ceci;Umbria;Fagioli 60, Lenticchie 50, Ceci 40, Farro 20, Carote 20, Pomodori 20, Olio d'oliva 10, Sale 1.3
Minestrone con pasta;380;minestrone con riso|minestrone alla genovese|pasta e minestrone;Liguria;Verdure miste 300, Pasta 30, Olio d'oliva 6, Parmigiano 6, Sale 0.4
Zuppa di pesce;420;cacciucco|brodetto|zuppa di cozze|brodetto di pesce|bouillabaisse;Toscana;Merluzzo 90, Calamari 50, Cozze e vongole 60, Gamberi 30, Pomodori 100, Pane bianco 40, Olio d'oliva 15, Sale 1.4
Zuppa di cipolle;350;soupe a l'oignon;;Cipolla 200, Brodo 150, Pane bianco 30, Emmental 25, Burro 12, Sale 0.6
Stracciatella in brodo;300;stracciatella romana|uovo in brodo;Lazio;Brodo 240, Uova 50, Parmigiano 10
Jota;350;;Friuli-Venezia Giulia;Fagioli 110, Cavolo 90, Patate 60, Pancetta 15, Olio d'oliva 8, Sale 1.2
Seupa valpellinentze;320;zuppa valdostana|zuppa alla valpellinese;Valle d'Aosta;Pane ai cereali 70, Taleggio 55, Cavolo 80, Brodo 100, Burro 12
Macco di fave;320;fave e cicoria|macco|pure di fave;Puglia;Fave 180, Cicoria 110, Olio d'oliva 16, Sale 1
Pasta in brodo;330;minestrina|pastina|pastina in brodo|riso in brodo;;Pasta 45, Brodo 260, Parmigiano 8, Olio d'oliva 3
Passatina di ceci;300;crema di ceci|vellutata di ceci|crema di lenticchie|vellutata di legumi;Toscana;Ceci 180, Olio d'oliva 10, Brodo 100, Sale 0.4
Gazpacho;300;;;Pomodori 180, Peperoni 40, Cetrioli 50, Olio d'oliva 12, Aceto 5, Sale 1.2
@secondi
Saltimbocca alla romana;170;saltimbocca|involtini di vitello|involtini di carne;Lazio;Vitello 130, Prosciutto crudo 20, Burro 12, Farina bianca 4, Vino 10, Sale 0.4
Ossobuco;280;ossobuco alla milanese|ossibuchi;Lombardia;Vitello 170, Pomodori 40, Carote 20, Cipolla 20, Burro 12, Farina bianca 6, Vino 20, Sale 1.2
Vitello tonnato;180;vitel tonné;Piemonte;Vitello 110, Salsa tonnata 55, Capperi 4, Sale 0.5
Spezzatino con patate;350;spezzatino|spezzatino di manzo|spezzatino di vitello|stufato|stufato di manzo|gulasch|goulash;;Manzo magro 150, Patate 130, Pomodori 40, Carote 20, Olio d'oliva 12, Sale 1.4
Spezzatino con piselli;320;;;Vitello 150, Piselli 110, Pomodori 40, Olio d'oliva 12, Sale 1.3
Brasato al Barolo;280;brasato|manzo brasato|peposo|stracotto|stracotto di manzo;Piemonte;Manzo magro 190, Vino 40, Carote 25, Cipolla 25, Olio d'oliva 12, Sale 1.3
Bollito misto;250;bollito|lesso|lesso di manzo|carne lessa;Piemonte;Manzo magro 130, Lingua 30, Cotechino 20, Coscia di pollo 40, Sale 1
Polpettone;200;polpettone al forno;;Macinato di manzo 130, Uova 15, Pane bianco 15, Parmigiano 10, Olio d'oliva 6, Sale 1
Polpette al sugo;260;polpette al pomodoro|polpette di carne al sugo;;Macinato di manzo 120, Pane bianco 15, Uova 12, Parmigiano 8, Pomodori 90, Olio d'oliva 10, Sale 1.3
Pollo alla cacciatora;300;cacciatora|coniglio alla cacciatora|coniglio alla ligure;Toscana;Coscia di pollo 190, Pomodori 70, Cipolla 20, Olive 12, Vino 15, Olio d'oliva 10, Sale 1.2
Pollo al curry;300;chicken curry|pollo tikka masala|tikka masala|butter chicken;;Petto di pollo 160, Panna 50, Cipolla 40, Yogurt bianco 30, Olio di semi 10, Sale 1.2
Pollo con peperoni;300;pollo ai peperoni|pollo alla romana;Lazio;Coscia di pollo 180, Peperoni 100, Pomodori 30, Olio d'oliva 12, Sale 1.2
Pollo al limone;190;petto di pollo al limone|pollo alle mandorle;;Petto di pollo 160, Farina bianca 8, Limone 20, Olio d'oliva 10, Sale 1
Involtini di melanzane;220;involtini alla siciliana|braciole messinesi|melanzane ripiene|zucchine ripiene|peperoni ripieni|verdure ripiene;Sicilia;Melanzane 130, Macinato di manzo 40, Pane bianco 15, Scamorza 20, Pomodori 40, Olio d'oliva 12, Sale 1
Parmigiana di melanzane;280;melanzane alla parmigiana|parmigiana|parmigiana di zucchine;Campania;Melanzane 180, Pomodori 100, Mozzarella 50, Parmigiano 18, Olio d'oliva 22, Sale 1.4
Pizzaiola;250;carne alla pizzaiola|bistecca alla pizzaiola|fettina alla pizzaiola;Campania;Manzo magro 150, Pomodori 100, Olio d'oliva 10, Capperi 3, Sale 1.2
Fegato alla veneziana;220;fegato alla cipolla|fegato con cipolle;Veneto;Fegato 130, Cipolla 100, Olio d'oliva 14, Sale 0.8
Coda alla vaccinara;300;;Lazio;Bistecca alla fiorentina 160, Pomodori 80, Sedano 40, Olio d'oliva 10, Vino 15, Sale 1.3
Abbacchio alla scottadito;180;agnello alla scottadito|costolette di agnello|agnello alla brace;Lazio;Agnello 170, Olio d'oliva 8, Sale 0.9
Salsiccia e friarielli;300;salsiccia e broccoli;Campania;Salsiccia 130, Cime di rapa 160, Olio d'oliva 14, Sale 0.5
Salsiccia e fagioli;320;fagioli all'uccelletto con salsiccia|fagioli con le cotiche;Toscana;Salsiccia 100, Fagioli 160, Pomodori 60, Olio d'oliva 8, Sale 0.5
Cotechino e lenticchie;320;cotechino con lenticchie|zampone e lenticchie|zampone con lenticchie;Emilia-Romagna;Cotechino 110, Lenticchie 190, Olio d'oliva 6, Pomodori 15, Sale 0.4
Cassoeula;380;casseula;Lombardia;Costine di maiale 130, Salsiccia 40, Cavolo 180, Carote 20, Olio d'oliva 6, Sale 0.8
Vitello alla milanese con rucola;230;cotoletta con rucola e pomodorini;Lombardia;Cotoletta 170, Insalata 30, Pomodori 40, Olio d'oliva 5
Scaloppine ai funghi con panna;230;;;Vitello 130, Funghi 60, Panna 25, Farina bianca 6, Burro 8, Sale 0.9
Tagliata rucola e grana;210;tagliata con rucola e grana|straccetti rucola e grana|tagliata rucola;Toscana;Manzo magro 160, Insalata 30, Parmigiano 15, Olio d'oliva 10, Sale 0.9
Bresaola rucola e grana;130;bresaola rucola e parmigiano|carpaccio di bresaola;Lombardia;Bresaola 80, Insalata 30, Parmigiano 15, Olio d'oliva 8, Limone 8
Prosciutto e melone;280;prosciutto crudo e melone|melone e prosciutto|prosciutto e fichi;Emilia-Romagna;Prosciutto crudo 60, Melone 220
Caprese;260;insalata caprese|mozzarella e pomodoro|pomodoro e mozzarella|mozzarella pomodoro;Campania;Mozzarella 125, Pomodori 125, Olio d'oliva 10, Sale 0.4
Pesce spada alla ghiotta;260;pesce spada alla siciliana|pesce spada alla messinese;Sicilia;Pesce spada 160, Pomodori 80, Olive 15, Capperi 5, Olio d'oliva 12, Sale 0.6
Baccalà alla vicentina;260;baccala mantecato|baccala alla livornese|baccala con patate|baccala in umido;Veneto;Baccalà 160, Latte intero 50, Cipolla 40, Olio d'oliva 25, Farina bianca 5, Parmigiano 5
Baccalà fritto;180;filetto di baccala|filetti di baccala;Lazio;Baccalà 130, Farina bianca 25, Olio di semi 15
Sarde in saor;200;sarde a beccafico|sarde al forno;Veneto;Sardine 120, Cipolla 60, Uvetta 6, Pinoli 5, Farina bianca 8, Olio d'oliva 14, Aceto 10, Sale 0.7
Alici fritte;160;alici impanate|acciughe fritte|sardine fritte;Campania;Alici fresche 120, Farina bianca 18, Olio di semi 15, Sale 0.8
Frittura mista di pesce;200;fritto misto di pesce|fritto misto di mare|frittura di calamari|frittura di paranza|calamari e gamberi fritti;;Calamari 90, Gamberi 50, Farina bianca 30, Olio di semi 20, Sale 1.2
Insalata di mare;220;insalata di polpo e patate|polpo e patate|polpo con patate;Liguria;Polpo 90, Calamari 40, Gamberi 25, Patate 50, Olio d'oliva 12, Limone 8, Sale 0.6
Seppie con piselli;300;calamari con piselli|seppie e piselli|seppie in umido;Lazio;Calamari 170, Piselli 100, Pomodori 40, Olio d'oliva 12, Sale 1
Salmone in crosta;220;;;Salmone 120, Pasta sfoglia 70, Spinaci 40, Ricotta 15, Sale 0.6
Uova in purgatorio;250;uova al pomodoro|uova al sugo|shakshuka;Campania;Uova 110, Pomodori 150, Olio d'oliva 12, Sale 1
Uova e pancetta;150;uova e bacon|bacon and eggs;;Uova 110, Pancetta 40, Olio d'oliva 4, Sale 0.2
Frittata di zucchine;220;frittata con zucchine|frittata di verdure|frittata agli asparagi|frittata di cipolle|frittata con le cipolle|frittata di patate|tortilla di patate|tortilla spagnola|frittata di spinaci;;Uova 115, Zucchine 90, Parmigiano 8, Olio d'oliva 12, Sale 0.7
Frittata di pasta;220;frittata di maccheroni|frittata di spaghetti;Campania;Pasta 60, Uova 80, Scamorza 20, Parmigiano 10, Olio d'oliva 12, Sale 0.7
Verdure fritte;200;melanzane a cotoletta|cotolette di melanzane|zucchine fritte|melanzane fritte|carciofi fritti|verdure pastellate;;Melanzane 150, Uova 15, Pane bianco 25, Olio di semi 20, Sale 1
Caponata;220;caponata siciliana|caponata di melanzane;Sicilia;Melanzane 130, Pomodori 40, Sedano 25, Olive 12, Capperi 4, Olio d'oliva 20, Zucchero 5, Aceto 6, Sale 0.9
Tofu saltato con verdure;280;tofu con verdure|tofu alla piastra con verdure|wok di verdure e tofu;;Tofu 130, Verdure miste 150, Olio di semi 8, Salsa di soia 12
@antipasti
Bruschetta al pomodoro;130;bruschetta|bruschette|bruschette al pomodoro|fett'unta|pane e pomodoro;Toscana;Pane di semola 70, Pomodori 70, Olio d'oliva 10, Sale 0.4
Crostini toscani;110;crostini ai fegatini|crostini misti;Toscana;Pane bianco 60, Fegato 40, Burro 6, Acciughe sott'olio 3, Capperi 3
Pane e olio;75;pane olio e sale|pane con olio;Puglia;Pane di semola 65, Olio d'oliva 10, Sale 0.2
Pane burro e marmellata;95;pane e marmellata|pane burro e zucchero;;Pane bianco 60, Burro 10, Marmellata 25
Pane e nutella;85;pane con la nutella|pane e crema di nocciole;;Pane bianco 60, Nutella 25
Pane burro e acciughe;85;pane burro e alici|crostini burro e acciughe;Liguria;Pane bianco 60, Burro 12, Acciughe sott'olio 12
Avocado toast;180;toast avocado|avocado toast con uovo|toast con avocado e uovo;;Pane ai cereali 60, Avocado 70, Uova 50, Olio d'oliva 4, Sale 0.4
Olive ascolane;120;olive all'ascolana|olive ascolane fritte;Marche;Olive 50, Macinato di manzo 25, Pane bianco 18, Uova 8, Olio di semi 14
Arancino;180;arancini|arancina|arancine|arancino al ragù|arancino al burro|arancini di riso|palla di riso;Sicilia;Riso bianco 55, Macinato di manzo 22, Mozzarella 18, Piselli 10, Pane bianco 14, Olio di semi 14, Sale 1.3
Supplì;110;suppli al telefono|suppli di riso;Lazio;Riso bianco 34, Mozzarella 16, Pomodori 20, Macinato di manzo 8, Pane bianco 10, Olio di semi 9, Sale 0.8
Mozzarella in carrozza;150;mozzarella fritta|mozzarelline fritte|mozzarella sticks;Campania;Mozzarella 60, Pane bianco 40, Uova 20, Farina bianca 6, Olio di semi 15, Sale 0.6
Panzerotto fritto;180;panzerotto|panzerotti|calzone fritto|pizza fritta|panzerotti fritti;Puglia;Farina bianca 70, Mozzarella 45, Pomodori 30, Olio di semi 15, Sale 1.8
Calzone;320;calzone al forno|calzone ripieno|pizza ripiena|pizza chiusa;Campania;Farina bianca 140, Mozzarella 70, Prosciutto cotto 40, Pomodori 50, Olio d'oliva 8, Sale 2.4
Torta salata;180;quiche|quiche lorraine|torta rustica|rustico|torta salata di verdure|torta salata zucchine|torta salata ricotta e spinaci;;Pasta brisé 65, Uova 35, Ricotta 40, Spinaci 40, Parmigiano 8, Panna 10, Sale 0.6
Torta pasqualina;180;erbazzone|torta di verdure|scarpaccia;Liguria;Pasta sfoglia 55, Bietole 80, Ricotta 40, Uova 25, Parmigiano 10, Olio d'oliva 4, Sale 0.7
Rustico leccese;110;rustico pugliese|sfogliatina salata|salatini|salatini di sfoglia;Puglia;Pasta sfoglia 60, Besciamella 25, Mozzarella 20, Pomodori 10, Sale 0.3
Casatiello;150;tortano|babà rustico|danubio salato|danubio;Campania;Farina bianca 65, Salame 22, Uova 20, Pecorino 15, Strutto 12, Sale 0.8
Focaccia di Recco;150;focaccia al formaggio|focaccia col formaggio;Liguria;Farina bianca 65, Stracchino 60, Olio d'oliva 12, Sale 1.6
Vol au vent;80;voulevant|vol-au-vent;;Pasta sfoglia 45, Besciamella 25, Funghi 15, Sale 0.2
Insalata russa;150;;;Patate 60, Piselli 25, Carote 25, Maionese 35, Uova 10, Sale 0.6
Cocktail di gamberi;130;gamberi in salsa rosa|gamberetti in salsa rosa;;Gamberi 80, Maionese 25, Ketchup 6, Insalata 20
Alici marinate con pane;130;;Campania;Alici fresche 80, Pane bianco 30, Olio d'oliva 12, Limone 10, Sale 0.6
Tagliere misto;200;tagliere|tagliere di salumi e formaggi|aperitivo con tagliere|antipasto all'italiana|antipasto misto|antipasto;;Prosciutto crudo 30, Salame 25, Mortadella 20, Formaggio stagionato 40, Olive 20, Pane bianco 50, Miele 5
@pizza
Pizza marinara;300;marinara|pizza rossa|base pizza|pizza base;Campania;Farina bianca 170, Pomodori 100, Olio d'oliva 12, Aglio 3, Sale 3.6
Pizza bianca con mozzarella;320;pizza bianca mozzarella|focaccia con mozzarella;;Farina bianca 170, Mozzarella 90, Olio d'oliva 12, Sale 3
Pizza bufala;360;pizza margherita di bufala|pizza alla bufala|pizza con bufala|margherita di bufala|bufalina;Campania;Farina bianca 170, Pomodori 90, Mozzarella di bufala 100, Olio d'oliva 8, Sale 3.3
Pizza vegetariana;420;pizza alle verdure|pizza con verdure|pizza ortolana|ortolana|pizza con le verdure|pizza melanzane|pizza alla norma;;Farina bianca 170, Pomodori 70, Mozzarella 80, Verdure miste 110, Olio d'oliva 10, Sale 3.3
Pizza tonno e cipolla;420;pizza al tonno|pizza tonno e cipolle;;Farina bianca 170, Pomodori 80, Mozzarella 80, Tonno in scatola 60, Cipolla 40, Olio d'oliva 6, Sale 3.3
Pizza napoli;370;pizza napoletana|pizza alla napoletana|pizza alle acciughe|pizza romana con acciughe;Campania;Farina bianca 170, Pomodori 90, Mozzarella 80, Acciughe sott'olio 15, Capperi 5, Olio d'oliva 8, Sale 3
Pizza prosciutto e funghi;410;pizza funghi|pizza ai funghi|pizza cotto e funghi;;Farina bianca 170, Pomodori 80, Mozzarella 80, Prosciutto cotto 45, Funghi 50, Olio d'oliva 6, Sale 3.2
Pizza quattro stagioni;420;quattro stagioni|pizza 4 stagioni;;Farina bianca 170, Pomodori 80, Mozzarella 80, Prosciutto cotto 30, Funghi 30, Carciofi 30, Olive 15, Olio d'oliva 6, Sale 3.2
Pizza salsiccia e friarielli;420;pizza friarielli e salsiccia|pizza salsiccia;Campania;Farina bianca 170, Mozzarella 80, Salsiccia 60, Cime di rapa 80, Olio d'oliva 10, Sale 3
Pizza patatine e würstel;440;pizza patatine|pizza con patatine|pizza con patatine fritte;;Farina bianca 170, Pomodori 80, Mozzarella 80, Patatine fritte 80, Würstel 40, Sale 3
Pizza crudo e rucola;400;pizza prosciutto crudo|pizza crudo|pizza rucola e grana|pizza crudo rucola e grana;;Farina bianca 170, Pomodori 80, Mozzarella 80, Prosciutto crudo 40, Insalata 20, Parmigiano 10, Olio d'oliva 6, Sale 3
Pizza mortadella e pistacchio;390;pizza mortadella|pizza mortadella e burrata;;Farina bianca 170, Mozzarella 70, Mortadella 50, Pistacchi 12, Burrata 40, Olio d'oliva 6, Sale 2.8
Pizza al taglio;200;trancio di pizza al taglio|pizzetta|pizzette|pizza in teglia|trancio pizza|pizza alla pala;Lazio;Farina bianca 95, Pomodori 50, Mozzarella 40, Olio d'oliva 8, Sale 2
Pizza surgelata;330;pizza cameo|pizza ristorante|pizza buitoni|pizza congelata;;Farina bianca 130, Pomodori 80, Mozzarella 70, Salame 15, Olio di semi 12, Sale 3.2
@panini
Panino con prosciutto cotto;180;panino al cotto|panino col cotto|panino prosciutto cotto|panino cotto e formaggio|panino prosciutto e formaggio;;Pane bianco 100, Prosciutto cotto 55, Emmental 25
Panino con prosciutto crudo;160;panino al crudo|panino crudo|panino crudo e mozzarella|panino prosciutto crudo;;Pane bianco 100, Prosciutto crudo 50, Mozzarella 30
Panino con mortadella;170;panino mortadella|panino alla mortadella|pizza e mortazza|pizza bianca e mortadella|pizza e mortadella|focaccia e mortadella;Emilia-Romagna;Pane bianco 100, Mortadella 70
Panino con porchetta;200;panino alla porchetta|panino porchetta;Lazio;Pane di semola 110, Porchetta 90
Panino con cotoletta;260;panino cotoletta|panino con la cotoletta|panino pollo fritto;;Pane bianco 100, Cotoletta 120, Insalata 15, Maionese 12
Panino con salsiccia;220;panino salsiccia|panino salsiccia e friarielli|panino con la salsiccia;;Pane bianco 100, Salsiccia 100, Cipolla 20
Panino con frittata;210;panino alla frittata|panino frittata;;Pane bianco 100, Frittata 110
Panino con tonno;210;panino al tonno|panino tonno e pomodoro|panino tonno|panino tonno e maionese|tramezzino al tonno;;Pane bianco 100, Tonno in scatola 60, Pomodori 35, Maionese 12
Panino caprese;230;panino pomodoro e mozzarella|panino mozzarella e pomodoro|focaccia pomodoro e mozzarella|focaccia caprese;;Pane bianco 100, Mozzarella 70, Pomodori 50, Olio d'oliva 6, Sale 0.2
Panino con pollo;220;panino al pollo|panino pollo e insalata|wrap di pollo|piadina con pollo|piadina pollo|sandwich al pollo;;Pane bianco 100, Petto di pollo 80, Insalata 20, Maionese 12, Sale 0.4
Panino con lampredotto;250;panino lampredotto;Toscana;Pane di semola 100, Trippa 140, Salsa verde 10
Pane ca' meusa;210;pani ca meusa|panino con la milza;Sicilia;Pane bianco 100, Cuore e rognone 80, Strutto 10, Scamorza 15, Sale 0.6
Panino con panelle;200;pane e panelle|pane e panella;Sicilia;Pane bianco 95, Panelle 100, Limone 5
Toast prosciutto e formaggio;130;toast|toast prosciutto cotto e formaggio|toast farcito|toast cotto e formaggio;;Pancarré 60, Prosciutto cotto 40, Sottilette 35
Piadina prosciutto crudo e squacquerone;220;piadina crudo e squacquerone|piadina squacquerone rucola e crudo|piadina prosciutto e formaggio|piadina farcita|piadina con prosciutto;Emilia-Romagna;Piadina 120, Prosciutto crudo 45, Stracchino 45, Insalata 10
Trapizzino;200;pizza e fichi;Lazio;Focaccia 110, Coscia di pollo 65, Pomodori 25, Olio d'oliva 4, Sale 0.4
Hot dog;170;panino con wurstel|hotdog|panino wurstel;;Pane bianco 70, Würstel 75, Ketchup 12, Senape 8
Panino vegetariano;220;panino vegano|panino con verdure|panino verdure grigliate|panino alle verdure|panino con falafel;;Pane ai cereali 100, Verdure miste 80, Hummus 30, Olio d'oliva 5, Sale 0.3
Pita gyros;320;gyros|gyros pita|souvlaki;;Pane arabo 90, Maiale 110, Tzatziki 40, Pomodori 40, Patatine fritte 30, Sale 1
@etnico
Bao;120;bao bun|bao al maiale|bao di maiale;;Pane all'olio 65, Maiale 45, Salsa teriyaki 8
Gyoza;150;ravioli cinesi|ravioli al vapore|ravioli alla griglia|dumpling|dumplings|dim sum|ravioli di carne al vapore;;Farina bianca 45, Maiale 45, Cavolo 40, Olio di semi 5, Salsa di soia 8
Involtini primavera;130;involtino primavera|spring roll|nems;;Farina bianca 35, Cavolo 40, Carote 15, Maiale 15, Olio di semi 15, Sale 1
Spaghetti di riso con verdure;320;spaghetti di riso|spaghetti di soia|pad thai|noodles saltati|yaki soba|yakisoba|yaki udon|noodles di riso|spaghetti di soia con verdure|noodles con verdure;;Pasta senza glutine 75, Verdure miste 80, Gamberi 40, Uova 20, Olio di semi 12, Salsa di soia 14
Pollo alle mandorle con riso;400;pollo in agrodolce|pollo agrodolce|pollo kung pao|maiale in agrodolce;;Petto di pollo 130, Riso bianco 60, Mandorle 15, Verdure miste 60, Olio di semi 10, Salsa di soia 15
Zuppa di miso;220;zuppa miso;;Brodo 190, Tofu 25, Alghe 2, Salsa di soia 6
Tempura;180;tempura di gamberi|tempura di verdure|ebi tempura|gamberi in tempura;;Gamberi 80, Farina bianca 30, Zucchine 30, Olio di semi 18, Sale 0.8
Chirashi;380;chirashi di salmone|donburi|chirashi misto;;Riso bianco 85, Salmone 100, Tonno fresco 40, Salsa di soia 10, Zucchero 5, Alghe 1
Katsu curry;420;pollo katsu|tonkatsu|katsudon;;Riso bianco 80, Cotoletta 150, Cipolla 40, Farina bianca 8, Salsa di soia 6, Sale 1
Bibimbap;420;bulgogi;;Riso bianco 80, Manzo magro 80, Verdure miste 120, Uova 50, Olio di semi 6, Salsa di soia 12, Zucchero 4
Tacos;230;taco|tacos di carne|fajitas|fajita|quesadilla|quesadillas|enchiladas;;Piadina 70, Manzo magro 70, Pomodori 35, Formaggio stagionato 20, Avocado 25, Sale 0.8
Burrito;380;burritos|burrito bowl|burrito di pollo;;Piadina 100, Riso bianco 30, Fagioli 70, Manzo magro 80, Formaggio stagionato 25, Pomodori 40, Sale 1
Chili con carne;350;chili|chili di carne;;Macinato di manzo 100, Fagioli 130, Pomodori 100, Peperoni 40, Cipolla 25, Olio d'oliva 8, Sale 1.3
Nachos;150;nachos con formaggio|nachos e guacamole|tortilla chips|doritos;;Patatine in busta 80, Salsa al formaggio 40, Pomodori 30
Paella;400;paella valenciana|paella de marisco|paella di pesce;;Riso bianco 85, Gamberi 45, Cozze e vongole 45, Petto di pollo 45, Piselli 20, Peperoni 30, Olio d'oliva 13, Sale 1.6
Moussaka;320;;;Melanzane 130, Agnello 80, Patate 60, Besciamella 50, Pomodori 40, Olio d'oliva 14, Sale 1.2
Insalata greca;300;insalata con feta;;Feta 70, Pomodori 100, Cetrioli 80, Olive 25, Cipolla 15, Olio d'oliva 12, Sale 0.2
Caesar salad;300;insalata caesar|insalata cesar|insalata di pollo;;Petto di pollo 110, Insalata 110, Pane fritto 25, Parmigiano 15, Maionese 25, Sale 0.4
Insalata nizzarda;350;insalata di tonno;;Tonno in scatola 80, Uova 55, Fagiolini 50, Pomodori 70, Insalata 60, Olive 15, Olio d'oliva 10, Sale 0.3
Insalata di legumi;260;insalata di ceci|insalata di lenticchie|insalata di fagioli|fagioli e tonno|insalata tonno e fagioli;;Ceci 150, Tonno in scatola 40, Pomodori 50, Cipolla 10, Olio d'oliva 10, Sale 0.3
Pollo e riso;330;riso e pollo|riso con pollo;;Riso basmati 80, Petto di pollo 140, Olio d'oliva 8, Sale 0.8
Curry di verdure;350;dahl|dal di lenticchie|curry di ceci|chana masala|curry vegetariano;;Ceci 110, Lenticchie 50, Verdure miste 120, Panna 25, Olio di semi 8, Sale 1.3
@contorni
Patate e fagiolini;250;insalata di patate|patate prezzemolate|fagiolini e patate;Liguria;Patate 150, Fagiolini 90, Olio d'oliva 10, Sale 0.6
Insalata mista condita;170;insalata condita|insalata verde condita|insalata con olio|insalata pomodori e mais;;Insalata 80, Pomodori 60, Carote 20, Olio d'oliva 9, Sale 0.4
Spinaci al burro;210;spinaci burro e parmigiano|spinaci saltati|erbette al burro;;Spinaci 200, Burro 12, Parmigiano 6, Sale 0.4
Verdure gratinate;220;finocchi gratinati|cavolfiore gratinato|gratin di verdure|finocchi al forno|gratin|patate gratinate|gateau di patate|gattò di patate;Campania;Cavolfiore 150, Besciamella 50, Parmigiano 12, Pane bianco 8, Sale 0.4
Fagioli all'uccelletto;230;fagioli in umido|fagioli al pomodoro|baked beans|fagioli alla messicana;Toscana;Fagioli 170, Pomodori 60, Olio d'oliva 10, Sale 0.5
Peperoni imbottiti;250;pomodori ripieni|pomodori al riso|pomodori con il riso;Lazio;Peperoni 160, Riso bianco 25, Macinato di manzo 25, Olive 8, Olio d'oliva 12, Sale 1
@colazione
Yogurt con frutta e granola;280;yogurt e granola|yogurt e frutta|yogurt con frutta|yogurt e muesli|yogurt greco con frutta|yogurt e cereali|yogurt greco e frutta;;Yogurt greco 170, Granola 30, Frutti di bosco 80
Yogurt greco con miele e noci;205;yogurt greco miele e noci|yogurt con miele e noci|yogurt miele e noci;;Yogurt greco 170, Miele 15, Noci 20
Latte e biscotti;250;latte con biscotti|biscotti e latte;;Latte intero 200, Biscotti 45
Latte e cereali;245;cereali con latte|cereali e latte|latte con cereali|cornflakes con latte|latte e cornflakes;;Latte intero 200, Cornflakes 45
Porridge con frutta;330;porridge con banana|porridge banana e mirtilli|avena e latte|avena con frutta;;Avena 50, Latte intero 200, Banana 80
French toast;170;pane fritto con uovo|pain perdu;;Pane all'olio 75, Uova 50, Latte intero 40, Burro 8, Miele 12
Ricotta e miele;135;ricotta con miele|ricotta miele e noci;;Ricotta 110, Miele 15, Noci 10
Granita con brioche;270;granita e brioche|brioche con gelato|brioche col tuppo con gelato|gelato con brioche;Sicilia;Ghiacciolo 180, Cornetto 90
Granola fatta in casa;45;granola casalinga|muesli fatto in casa|muesli casalingo;;Avena 26, Mandorle 6, Noci 5, Semi di zucca 4, Olio d'oliva 3, Miele 3
Yogurt alla frutta fatto in casa;175;yogurt con frutta fatto in casa|yogurt alla frutta casalingo|yogurt con fragole fatto in casa;;Yogurt greco 125, Fragole 50
@dolci
Crostata casalinga;100;crostata fatta in casa|crostata di casa|crostata della nonna|crostata della mamma|crostata di marmellata casalinga|crostata di marmellata fatta in casa|crostata alla marmellata casalinga|crostata alla marmellata fatta in casa|crostata di frutta casalinga|crostata di frutta fatta in casa;;Farina bianca 22, Farina integrale 18, Olio d'oliva 10, Uova 14, Albicocche 50, Zucchero 7, Limone 2
Crostata casalinga integrale;100;crostata integrale casalinga|crostata integrale fatta in casa|crostata fatta in casa integrale|crostata fit fatta in casa|crostata leggera fatta in casa;;Farina integrale 32, Avena 8, Olio d'oliva 9, Uova 15, Albicocche 55, Miele 4, Limone 2
Biscotti fatti in casa;45/15;biscotti casalinghi|biscotto fatto in casa|biscotti della nonna|frollini fatti in casa|frollini casalinghi;;Farina bianca 16, Farina integrale 14, Olio d'oliva 7, Uova 8, Zucchero 4, Limone 1
Biscotti d'avena fatti in casa;45/15;biscotti di avena fatti in casa|biscotti avena fatti in casa|biscotti integrali fatti in casa|biscotti fit fatti in casa;;Avena 22, Banana 20, Mandorle 6, Cioccolato fondente 4, Olio d'oliva 2
Torta di mele casalinga;120;torta di mele fatta in casa|torta alle mele fatta in casa|torta di mele della nonna|torta di mele di casa;;Mela 65, Farina bianca 18, Farina integrale 14, Uova 16, Yogurt bianco 18, Olio d'oliva 7, Zucchero 7, Limone 3
Torta allo yogurt casalinga;100;torta allo yogurt fatta in casa|torta casalinga|torta fatta in casa|torta della nonna fatta in casa|torta della mamma|torta soffice fatta in casa|torta margherita fatta in casa|torta paradiso fatta in casa;;Farina bianca 20, Farina integrale 16, Yogurt bianco 28, Uova 18, Olio d'oliva 8, Zucchero 8, Limone 2
Torta al cioccolato casalinga;100;torta al cioccolato fatta in casa|torta al cacao fatta in casa|torta caprese fatta in casa;;Cioccolato fondente 18, Uova 22, Farina integrale 16, Farina bianca 10, Mandorle 8, Olio d'oliva 7, Zucchero 6, Latte intero 15
Torta di carote casalinga;100;torta di carote fatta in casa|torta alle carote fatta in casa|camille fatte in casa;;Carote 38, Farina integrale 22, Mandorle 12, Uova 18, Olio d'oliva 7, Zucchero 6, Arancia 10
Plumcake fatto in casa;80;plumcake casalingo|plum cake fatto in casa|plumcake allo yogurt fatto in casa;;Farina bianca 16, Farina integrale 14, Yogurt bianco 24, Uova 14, Olio d'oliva 6, Zucchero 6, Limone 2
Muffin fatti in casa;75/75;muffin casalinghi|muffin fatto in casa|muffin ai mirtilli fatti in casa;;Farina bianca 14, Farina integrale 14, Yogurt bianco 18, Uova 12, Mirtilli 20, Olio d'oliva 5, Zucchero 5
Ciambellone fatto in casa;90;ciambellone casalingo|ciambella fatta in casa|ciambella casalinga|ciambellone della nonna;;Farina bianca 20, Farina integrale 14, Uova 16, Latte intero 18, Olio d'oliva 7, Zucchero 7, Limone 2
Pancake fatti in casa;120/40;pancakes fatti in casa|pancake casalinghi|pancake fatto in casa|pancake all'avena fatti in casa;;Avena 35, Uova 35, Latte intero 50, Banana 25, Olio d'oliva 3
Crêpe fatte in casa;90/90;crepes fatte in casa|crepe fatta in casa|crepes casalinghe;;Farina integrale 15, Farina bianca 15, Uova 28, Latte intero 45, Olio d'oliva 3
Brownie fatti in casa;60/60;brownies fatti in casa|brownie casalinghi|brownie fatto in casa;;Cioccolato fondente 16, Uova 15, Farina integrale 12, Noci 7, Olio d'oliva 6, Zucchero 5
Tiramisù fatto in casa;120;tiramisu casalingo|tiramisu della nonna;;Ricotta 35, Mascarpone 22, Uova 18, Farina bianca 18, Caffè 22, Cioccolato fondente 5, Zucchero 6
Gelato fatto in casa;110;gelato casalingo|gelato alla frutta fatto in casa|nice cream;;Yogurt greco 55, Fragole 40, Banana 25, Miele 4
Marmellata fatta in casa;25;marmellata casalinga|confettura fatta in casa|confettura casalinga|composta fatta in casa;;Albicocche 42, Zucchero 3.5, Limone 2
Crema di nocciole fatta in casa;20;crema di nocciole casalinga|nutella fatta in casa|nutella casalinga|crema spalmabile fatta in casa|crema al cioccolato fatta in casa;;Nocciole 13, Cioccolato fondente 5, Miele 2
Barrette d'avena fatte in casa;35/35;barrette di avena fatte in casa|barretta di avena fatta in casa|barrette ai cereali fatte in casa|barrette fatte in casa|barretta fatta in casa|barrette energetiche fatte in casa;;Avena 16, Datteri 8, Mandorle 6, Semi di zucca 3, Cioccolato fondente 3
@cereali
Pane fatto in casa;70/35;pane casalingo|pane fatto in casa con lievito madre|pane con lievito madre;;Farina bianca 30, Farina integrale 22, Olio d'oliva 2, Sale 0.5
Pane integrale fatto in casa;70/35;pane integrale casalingo|pane integrale con lievito madre;;Farina integrale 42, Semi di girasole 3, Olio d'oliva 1.5, Sale 0.5
Focaccia fatta in casa;100;focaccia casalinga|schiacciata fatta in casa;;Farina bianca 38, Farina integrale 22, Olio d'oliva 9, Sale 0.9
Piadina fatta in casa;100;piadina casalinga|piadine fatte in casa|piadina all'olio fatta in casa;;Farina bianca 35, Farina integrale 25, Olio d'oliva 7, Sale 0.7
Cracker fatti in casa;30/10;crackers fatti in casa|cracker casalinghi|cracker ai semi fatti in casa;;Farina integrale 20, Semi di sesamo 4, Semi di lino 2, Olio d'oliva 4, Sale 0.25
Grissini fatti in casa;30/10;grissini casalinghi|grissino fatto in casa;;Farina bianca 14, Farina integrale 12, Olio d'oliva 3, Sale 0.25
Taralli fatti in casa;40/10;taralli casalinghi|tarallucci fatti in casa;;Farina bianca 18, Farina integrale 12, Olio d'oliva 6, Vino 4, Sale 0.35
Gnocchi fatti in casa;180;gnocchi casalinghi|gnocchi di patate fatti in casa|gnocchi della nonna;;Patate 130, Farina bianca 38, Uova 12, Sale 0.5
Pasta fresca fatta in casa;100;pasta fatta in casa|pasta all'uovo fatta in casa|tagliatelle fatte in casa|tagliatelle della nonna|pasta casalinga;;Pasta all'uovo 75, Uova 25
@pizza
Pizza fatta in casa;330;pizza casalinga|pizza margherita fatta in casa|pizza in teglia fatta in casa|pizza margherita casalinga;;Farina bianca 105, Farina integrale 55, Pomodori 90, Mozzarella 80, Olio d'oliva 9, Sale 1.6
Pizza integrale fatta in casa;330;pizza integrale casalinga|pizza fatta in casa integrale;;Farina integrale 150, Pomodori 95, Mozzarella 80, Olio d'oliva 9, Sale 1.5
@tuberi
Patatine al forno fatte in casa;180;patatine fatte in casa|patate al forno fatte in casa|patatine casalinghe|chips di patate fatte in casa|patatine in friggitrice ad aria;;Patate 200, Olio d'oliva 7, Sale 0.5
Purè fatto in casa;200;pure di patate fatto in casa|pure casalingo|purea fatta in casa;;Patate 160, Latte intero 45, Olio d'oliva 4, Sale 0.4
@primi
Lasagne fatte in casa;300;lasagne casalinghe|lasagna fatta in casa|lasagne della nonna|pasta al forno fatta in casa;;Pasta all'uovo 60, Macinato di manzo 65, Pomodori 85, Latte intero 75, Farina bianca 6, Olio d'oliva 7, Parmigiano 14, Carote 15, Cipolla 10, Sale 1
Pasta al pesto fatto in casa;270;pasta al pesto casalingo|pasta con pesto fatto in casa|trofie al pesto fatto in casa|linguine al pesto fatto in casa;;Pasta 90, Olio d'oliva 16, Pinoli 7, Parmigiano 12, Pecorino 3, Aglio 1, Spezie ed erbe 8, Sale 0.7
@panini
Hamburger fatto in casa;240;hamburger casalingo|panino con hamburger fatto in casa|burger fatto in casa|cheeseburger fatto in casa;;Pane ai cereali 75, Macinato di manzo 120, Insalata 20, Pomodori 30, Olio d'oliva 4, Sale 0.6
@secondi
Polpette fatte in casa;200/40;polpette casalinghe|polpette della nonna|polpette al sugo fatte in casa;;Macinato di manzo 130, Uova 20, Pane integrale 20, Parmigiano 12, Pomodori 40, Olio d'oliva 6, Sale 0.7
Cotoletta fatta in casa;160;cotoletta casalinga|cotoletta di pollo fatta in casa|cotoletta al forno fatta in casa;;Petto di pollo 125, Uova 18, Pane integrale 20, Olio d'oliva 6, Limone 5, Sale 0.5
Nuggets di pollo fatti in casa;160/25;nuggets fatti in casa|pepite di pollo fatte in casa|pollo impanato fatto in casa|bastoncini di pollo fatti in casa|cordon bleu fatto in casa;;Petto di pollo 125, Uova 16, Avena 18, Olio d'oliva 5, Sale 0.5
Bastoncini di pesce fatti in casa;160/32;bastoncini di pesce casalinghi|filetti di pesce impanati fatti in casa|pesce impanato fatto in casa;;Merluzzo 130, Uova 16, Pane integrale 20, Olio d'oliva 6, Limone 5, Sale 0.5
@legumi
Burger vegetale fatto in casa;120;burger vegetale casalingo|burger vegano fatto in casa|hamburger vegetale fatto in casa|polpette vegetali fatte in casa|burger di ceci fatto in casa|burger di lenticchie fatto in casa;;Ceci 75, Lenticchie 35, Avena 15, Carote 20, Olio d'oliva 5, Sale 0.4
Hummus fatto in casa;60;hummus casalingo|hummus di ceci fatto in casa;;Ceci 45, Tahina 8, Olio d'oliva 6, Limone 6, Aglio 1, Sale 0.25
@salse
Pesto fatto in casa;40;pesto casalingo|pesto alla genovese fatto in casa|pesto di basilico fatto in casa;;Olio d'oliva 16, Pinoli 6, Parmigiano 7, Pecorino 3, Aglio 1, Spezie ed erbe 8, Sale 0.15
Maionese fatta in casa;20;maionese casalinga;;Olio d'oliva 15, Tuorlo 4, Limone 2, Sale 0.1
Besciamella fatta in casa;60;besciamella casalinga;;Latte intero 55, Farina integrale 4, Olio d'oliva 3, Sale 0.15
Brodo fatto in casa;250;brodo casalingo|brodo vegetale fatto in casa|brodo di carne fatto in casa|brodo di pollo fatto in casa;;Carote 30, Sedano 20, Cipolla 20, Petto di pollo 15, Sale 0.4
Sugo al pomodoro fatto in casa;100;sugo fatto in casa|sugo casalingo|salsa di pomodoro fatta in casa|passata fatta in casa|sugo al pomodoro casalingo;;Pomodori 115, Olio d'oliva 6, Cipolla 10, Sale 0.35
Ragù fatto in casa;100;ragu casalingo|ragu alla bolognese fatto in casa|ragu della nonna;;Macinato di manzo 45, Pomodori 65, Carote 12, Cipolla 10, Sedano 8, Olio d'oliva 5, Vino 8, Sale 0.45
Ketchup fatto in casa;20;ketchup casalingo|salsa barbecue fatta in casa;;Pomodori 40, Aceto 3, Miele 1.5, Cipolla 4, Sale 0.15
@bevande
Tè freddo fatto in casa;250;te freddo casalingo|the freddo fatto in casa|te freddo alla pesca fatto in casa|te freddo al limone fatto in casa;;Tè 220, Pesca 30, Limone 10
Limonata fatta in casa;250;limonata casalinga|aranciata fatta in casa;;Acqua 215, Limone 35, Miele 2
Cioccolata calda fatta in casa;200;cioccolata calda casalinga|cioccolata in tazza fatta in casa;;Latte intero 185, Cioccolato fondente 16, Miele 3
`;
