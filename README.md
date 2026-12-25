# Hormon Detector

Scrivi o fotografi un pasto e vedi come muove 10 ormoni e cosa cambia su viso, mascella, pelle, occhiaie e capelli.

Next.js 16, Supabase (login e database), Claude tramite Vercel AI Gateway.

## Come funziona

1. **Lettura.** Prima si prova con l'archivio: 718 cibi e piatti italiani con oltre 3.300 nomi (`lib/cibi/`) e 25.094 prodotti confezionati (`data/prodotti.json`). L'AI (`lib/ai.ts`) serve solo per le foto e per le parole che l'archivio non conosce; se non risponde, si va avanti con quello che l'archivio ha capito. Le quantità inserite a mano vincono sempre.
2. **Calcolo.** `lib/engine.ts` ricava ormoni, effetti e punteggio dai nutrienti. È deterministico, gira anche nel browser (porzioni e simulazioni) e ha i suoi test.
3. **Testi e fonti.** `lib/content.ts` contiene schede, limiti delle prove e studi.

Le pagine ricalcolano i punteggi dai nutrienti salvati, quindi cambiando il motore si aggiorna anche il diario.

## Sezioni

`/cibi` (archivio e schede), `/pasto` (comporre e salvare), `/diario` (giorni e pasti), `/analisi` (andamento, ormoni, zone), `/profilo`. I vecchi indirizzi `/app/…` portano a quelli nuovi (`next.config.ts`).

## Accesso

Senza accesso si aprono solo `/login`, `/reset-password`, `/auth/callback` e `/privacy`. Lo decide `proxy.ts`, che è chiuso in partenza: una pagina nuova è riservata finché non la si aggiunge all'elenco. Le API rispondono 401. Ogni pagina ricontrolla l'utente per conto suo e il database ha le sue regole per riga. La sessione sta in cookie che il codice del browser non può leggere: il browser non parla mai direttamente con Supabase.

I risultati sono stime a scopo informativo, non misure e non consigli medici.

## Sviluppo

```bash
npm install
npx supabase start            # database e login in locale
cp .env.example .env.local    # URL e chiave li stampa il comando sopra
npm run dev
npm test && npm run lint
npm run test:database                   # schema, regole per riga e limiti su un Postgres vero in memoria
npm run build && npm run test:accesso   # nessuno entra senza accesso, ognuno vede solo i suoi pasti
npm run prova                           # il sito con un account e due settimane di pasti finti, senza Supabase
```

## Aggiornare i prodotti confezionati

`scripts/prodotti.sql` (DuckDB) estrae i prodotti venduti in Italia dal file ufficiale di Open Food Facts, `node scripts/prodotti.mjs estratto.jsonl` li pulisce e riscrive `data/prodotti.json`. L'estrazione scarica più di 1 GB.

## Dati di altri

- Prodotti confezionati: [Open Food Facts](https://it.openfoodfacts.org), licenza [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Anche `data/prodotti.json` è sotto ODbL.
- Testa del volto (`public/volto.bin`): media dei volti di base di [MakeHuman](https://github.com/makehumancommunity/makehuman), licenza CC0. Si rifà con `scripts/volto.mjs`.

## Messa in linea

Serve un progetto Supabase tutto suo: lo schema usa nomi comuni (`profiles`, `meals`, `foods`).

1. Applica `supabase/migrations`.
2. In Authentication → URL Configuration metti l'indirizzo del sito come Site URL e `https://<sito>/auth/callback` fra i Redirect URLs.
3. In Authentication → Email Templates incolla `supabase/templates/conferma.html` (Confirm signup) e `recupero.html` (Reset password).
4. Configura un SMTP proprio. Quello predefinito di Supabase scrive solo ai membri del team: senza, chi si registra non riceve il link.
5. Password minima di 8 caratteri, conferma dell'email attiva.
6. Su Vercel imposta `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `NEXT_PUBLIC_SITE_URL`.

Limiti AI: 20 letture al giorno per persona e 300 in totale, nella migrazione.
