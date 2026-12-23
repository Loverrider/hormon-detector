# Hormon Detector

Scrivi o fotografi un pasto e vedi come muove 10 ormoni e cosa cambia su viso, mascella, pelle, sguardo, capelli e muscoli.

Next.js 16, Supabase (login e database), Claude tramite Vercel AI Gateway.

## Come funziona

1. **Lettura.** Prima si prova con l'archivio: 664 cibi e piatti italiani con circa 3.000 nomi (`lib/cibi/`) e 4.213 prodotti confezionati (`data/prodotti.json`). L'AI (`lib/ai.ts`) serve solo per le foto e per le parole che l'archivio non conosce; se non risponde, si va avanti con quello che l'archivio ha capito. Le quantità inserite a mano vincono sempre.
2. **Calcolo.** `lib/engine.ts` ricava ormoni, effetti e punteggio dai nutrienti. È deterministico, gira anche nel browser (cursori ed esempi della pagina di accesso) e ha i suoi test.
3. **Testi e fonti.** `lib/content.ts` contiene schede, limiti delle prove e studi.

Nel database si salvano solo i nutrienti: i punteggi si ricalcolano ogni volta, quindi cambiando il motore si aggiorna anche il diario.

## Accesso

Senza accesso si aprono solo `/login` e `/privacy`. Lo decide `proxy.ts`, che è chiuso in partenza: una pagina nuova è riservata finché non la si aggiunge all'elenco. Le API rispondono 401. Ogni pagina ricontrolla l'utente per conto suo e il database ha le sue regole per riga.

I risultati sono stime a scopo informativo, non misure e non consigli medici.

## Sviluppo

```bash
npm install
npx supabase start            # database e login in locale
cp .env.example .env.local    # URL e chiave li stampa il comando sopra
npm run dev
npm test && npm run lint
npm run build && npm run test:accesso   # nessuno entra senza accesso
npm run prova                           # il sito con un account e due settimane di pasti finti, senza Supabase
```

Per la registrazione in locale, metti in `supabase/functions/.env` l'hash del segreto:
`HD_SIGNUP_SECRET_SHA256=$(printf %s "$HD_SIGNUP_SECRET" | sha256sum | cut -d' ' -f1)`.

## Aggiornare i prodotti confezionati

`scripts/prodotti.sql` (DuckDB) estrae i prodotti venduti in Italia dal file ufficiale di Open Food Facts, `node scripts/prodotti.mjs estratto.jsonl` li pulisce e riscrive `data/prodotti.json`. L'estrazione scarica più di 1 GB.

## Dati di altri

- Prodotti confezionati: [Open Food Facts](https://it.openfoodfacts.org), licenza [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Anche `data/prodotti.json` è sotto ODbL.
- Testa del volto (`public/volto.bin`): media dei volti di base di [MakeHuman](https://github.com/makehumancommunity/makehuman), licenza CC0. Si rifà con `scripts/volto.mjs`.

## Messa in linea

- Applica `supabase/migrations`.
- Pubblica `hd-signup` senza verifica JWT, sostituendo `__HD_SIGNUP_SECRET_SHA256__` con l'hash del segreto. La funzione crea account già confermati, perché l'SMTP predefinito di Supabase scrive solo ai membri del team. Con un SMTP proprio si possono aggiungere verifica dell'email e recupero password.
- Su Vercel imposta `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` e `HD_SIGNUP_SECRET`.

Limiti AI: 20 letture al giorno per persona e 300 in totale, in `hd_consume_ai()`.
