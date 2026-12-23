# Hormon Detector

Scrivi o fotografi un pasto e vedi come muove 10 ormoni e cosa cambia su viso, mascella, pelle, sguardo, capelli e muscoli.

Next.js 16, Supabase (login e database), Claude tramite Vercel AI Gateway.

## Come funziona

1. **Lettura.** L'AI trasforma testo o foto in alimenti, grammi e nutrienti (`lib/ai.ts`). Se non risponde, ci pensa l'archivio di circa 125 cibi italiani (`lib/foods.ts`). Le quantità inserite a mano vincono sempre.
2. **Calcolo.** `lib/engine.ts` ricava ormoni, effetti e punteggio dai nutrienti. È deterministico, gira anche nel browser (simulatore e prova pubblica) e ha i suoi test.
3. **Testi e fonti.** `lib/content.ts` contiene schede, limiti delle prove e studi.

Nel database si salvano solo i nutrienti: i punteggi si ricalcolano ogni volta, quindi cambiando il motore si aggiorna anche il diario.

I risultati sono stime a scopo informativo, non misure e non consigli medici.

## Sviluppo

```bash
npm install
npx supabase start            # database e login in locale
cp .env.example .env.local    # URL e chiave li stampa il comando sopra
npm run dev
npm test && npm run lint
```

Per la registrazione in locale, metti in `supabase/functions/.env` l'hash del segreto:
`HD_SIGNUP_SECRET_SHA256=$(printf %s "$HD_SIGNUP_SECRET" | sha256sum | cut -d' ' -f1)`.

## Messa in linea

- Applica `supabase/migrations`.
- Pubblica `hd-signup` senza verifica JWT, sostituendo `__HD_SIGNUP_SECRET_SHA256__` con l'hash del segreto. La funzione crea account già confermati, perché l'SMTP predefinito di Supabase scrive solo ai membri del team. Con un SMTP proprio si possono aggiungere verifica dell'email e recupero password.
- Su Vercel imposta `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` e `HD_SIGNUP_SECRET`.

Limiti AI: 20 letture al giorno per persona e 300 in totale, in `hd_consume_ai()`.
