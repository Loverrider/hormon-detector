/** Due settimane di pasti finti per l'account di prova, calcolati con il motore vero e salvati come fa il sito. */
import { createServer } from "vite";
import { come } from "./postgres.mjs";

const GIORNATE = [
  ["cappuccino e cornetto", "pollo, riso e zucchine", null, "pizza margherita e birra"],
  ["yogurt greco con noci e miele", "orecchiette con cime di rapa", "una mela", "salmone, patate e spinaci"],
  ["pane e nutella", "lasagne", null, "ramen"],
  ["uova e pane integrale", "insalata di ceci e tonno", "caffè e biscotti", "minestrone"],
  [null, "hamburger e patatine fritte", "gelato", null],
];

export async function semina(pg, utente, giorni = 15) {
  const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error", configFile: false });
  const carica = (f) => vite.ssrLoadModule(`/lib/${f}.ts`);
  const [{ leggiTesto, PER_NOME }, { analizza }, { SLOT, SLOT_ORA }, { rigaDaCibo, totali, nomePasto, misuraDi }, { giorno, spostaGiorno, daRoma }] =
    await Promise.all(["foods", "engine", "slot", "piatto", "date"].map(carica));
  const oggi = giorno(new Date());
  for (let i = 0; i < giorni; i++) {
    if (i === 6) continue; // un giorno saltato
    const g = spostaGiorno(oggi, -i);
    for (const [n, slot] of SLOT.entries()) {
      const testo = GIORNATE[(i + 1) % GIORNATE.length][n];
      if (!testo || (i === 0 && n > 1)) continue;
      const righe = leggiTesto(testo).voci.map((v) => rigaDaCibo(PER_NOME.get(v.nome), v.grammi));
      const nutrienti = totali(righe);
      const a = analizza(nutrienti, slot, "n", []);
      const pasto = {
        logged_date: g, meal_slot: slot, logged_at: daRoma(g, SLOT_ORA[slot]).toISOString(), name: nomePasto(righe), notes: {}, modifiers_json: {},
        nutrients_json: nutrienti, hormone_snapshot_json: a.ormoni, face_snapshot_json: a.aree, total_score: a.punteggio, thumbnail: null,
      };
      const alimenti = righe.map((r) => ({ food_id: r.id, custom_name: null, quantity_grams: r.grammi, household_anchor_label: misuraDi(r), modifiers_json: {} }));
      await come(pg, utente, (tx) => tx.query("select public.save_meal($1::jsonb, $2::jsonb)", [JSON.stringify(pasto), JSON.stringify(alimenti)]));
    }
  }
  await vite.close();
}
