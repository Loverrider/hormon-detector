# Progetto del sito

## Brief

- **Tipo:** software (`kind: software`), app con accesso obbligatorio.
- **Per chi:** chi segue il looksmaxxing e vuole sapere cosa fa un pasto al viso, alla pelle, alle occhiaie, ai capelli. Dai 14 anni.
- **Azione principale:** scrivere un pasto e leggere il punteggio. Fuori: accedere o registrarsi.
- **Materiale vero:** il motore di calcolo, l'archivio dei cibi, le fonti PubMed. Nessuna foto di persone, nessuna recensione, nessun logo di terzi.

## Fatti usabili nei testi

- 10 ormoni, 5 zone dell'aspetto, punteggio da 0 a 100.
- Numero di cibi e piatti: si legge dall'archivio (`FOODS.length`), non si scrive a mano.
- L'AI legge soltanto cosa c'è nel piatto. Il calcolo è fisso: stesso pasto, stesso risultato.
- Tempi: viso e occhi la mattina dopo, pelle 1-3 mesi, capelli 2-4 mesi.

## Direzione

Una scansione del viso che emerge dal nero: linee di livello chiare, un solo colore che cambia con il pasto, numeri enormi.

- **Colore = informazione.** L'interfaccia è bianca su nero sfumato. Rosso → verde compare solo dove c'è un voto, sempre con un segno e una parola.
- **Carattere:** Mona Sans, una sola famiglia. Largo e pesante per numeri e titoli, normale per il resto.
- **Un effetto solo:** il volto in 3D con Three.js, caricato dopo il testo. Si gonfia, si asciuga e mostra le occhiaie secondo il pasto. Si ridisegna quando cambia qualcosa, mai in continuazione. Senza WebGL resta un'immagine.
- **Vetro solo sulla barra in basso.** Il resto è piatto.

## Schermate

| Pagina | Idea |
|---|---|
| `/login` | Volto in allerta con 5 zone in rosso e arancio, riquadro Accedi / Registrati |
| `/cibi` | Oggi in breve, cerca, gruppi, scorciatoie. Una scheda per cibo: voto, porzione, zone, ormoni |
| `/pasto` | Quando, cosa, quanto. Ogni ingrediente si corregge prima di salvare |
| `/diario` | Settimana, i quattro pasti del giorno, media. Dentro un pasto: zone, ormoni, simulazione |
| `/analisi` | 7 o 30 giorni: andamento, zone, ormoni e i pasti che li muovono |
| `/profilo` | Dati biologici, zone da seguire, sensibilità, sicurezza, preferenze, esportazione |

Una sezione risponde a una domanda sola. Una schermata ha un solo pulsante pieno.

## Accettazione

1. Senza accesso si aprono solo `/login`, `/reset-password`, `/auth/callback` e `/privacy`; ogni altra pagina porta al login, ogni API risponde 401.
2. Un pasto scritto con parole dell'archivio dà un risultato senza chiamare l'AI.
3. La barra non anima larghezze né altezze, non copia la pagina e non lavora mentre si scorre.
4. Nessuno scorrimento orizzontale a 1440, 1024, 820, 768, 390 e 320 px. Bersagli di almeno 44 px. Contrasto AA.
5. Test, lint, tipi e build passano.
6. Mai consigli di mangiare meno o saltare pasti. Avvertenza in ogni pagina con stime.
