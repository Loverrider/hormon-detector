/** `npm run prova`: il sito in locale con un account e due settimane di pasti finti. Nessun dato vero. */
import { spawn } from "node:child_process";
import { ACCOUNT, AMBIENTE, avvia } from "./supabase-finto.mjs";

const { tabelle, utente } = await avvia();
const PASTI = [
  ["Cappuccino e cornetto", "colazione"], ["Pollo, riso e zucchine", "pranzo"], ["Pizza margherita e birra", "cena"],
  ["Yogurt greco con noci e miele", "colazione"], ["Orecchiette con cime di rapa", "pranzo"], ["Salmone, patate e spinaci", "cena"],
  ["Pane e nutella", "merenda"], ["Lasagne", "pranzo"], ["Ramen", "cena"], ["Insalata di ceci e tonno", "pranzo"],
  ["Minestrone", "cena"], ["Hamburger e patatine", "cena"], ["Uova e pane integrale", "colazione"], ["Tiramisù", "notte"],
];
export const semina = async (leggi) => {
  for (let i = 0; i < 26; i++) {
    const [testo, momento] = PASTI[(i * 5) % PASTI.length];
    const l = leggi(testo.toLowerCase());
    if (!l || i % 9 === 4) continue;
    const quando = new Date(Date.now() - i * 13 * 3600e3).toISOString();
    tabelle.hd_meals.push({ id: crypto.randomUUID(), user_id: utente.id, created_at: quando, nome: testo, descrizione: testo, momento, fonte: "archivio", nutrienti: l.nutrienti, alimenti: l.voci, note: {}, miniatura: null });
  }
};

const { createServer } = await import("vite");
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
await semina((await vite.ssrLoadModule("/lib/foods.ts")).leggiTesto);
await vite.close();

const porta = process.env.PORT ?? "3000";
const modo = process.argv[2] === "start" ? "start" : "dev";
console.log(`Email ${ACCOUNT.email}, password ${ACCOUNT.password}`);
spawn(process.execPath, ["node_modules/next/dist/bin/next", modo, "-p", porta, "-H", "localhost"], { env: { ...process.env, ...AMBIENTE }, stdio: "inherit" })
  .on("exit", (c) => process.exit(c ?? 0));
