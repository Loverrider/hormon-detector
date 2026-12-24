/**
 * `npm run prova`: il sito in locale con un account e due settimane di pasti finti. Nessun dato vero.
 * `npm run prova -- start` usa la versione compilata; `--vuoto` parte senza pasti; `--subito` toglie la conferma via email.
 * Le email non partono: i link compaiono qui.
 */
import { spawn } from "node:child_process";
import { ACCOUNT, AMBIENTE, avvia } from "./supabase-finto.mjs";
import { semina } from "./semina.mjs";

const vuole = (x) => process.argv.includes(x);
process.env.MOSTRA_POSTA = "1";
const { pg, utente } = await avvia({ conferma: !vuole("--subito") });
if (!vuole("--vuoto")) await semina(pg, utente.id);

const porta = process.env.PORT ?? "3000";
console.log(`Email ${ACCOUNT.email}, password ${ACCOUNT.password}`);
spawn(process.execPath, ["node_modules/next/dist/bin/next", vuole("start") ? "start" : "dev", "-p", porta, "-H", "localhost"], { env: { ...process.env, ...AMBIENTE, PORT: porta }, stdio: "inherit" })
  .on("exit", (c) => process.exit(c ?? 0));
