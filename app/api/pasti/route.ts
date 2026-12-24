import { revalidatePath } from "next/cache";
import { z } from "zod";
import { daRoma, eGiorno } from "@/lib/date";
import { analizza } from "@/lib/engine";
import { oggi, schemaNote } from "@/lib/pasti";
import { MAX_RIGHE, misuraDi, nomePasto, risolvi, schemaRifinitura, schemaVoce, totali } from "@/lib/piatto";
import { prodotto } from "@/lib/prodotti";
import { momentoDi, SLOT } from "@/lib/slot";
import { db, profilo, utente } from "@/lib/supabase";

const schema = z.strictObject({
  slot: z.enum(SLOT),
  giorno: z.string().refine(eGiorno),
  ora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  voci: z.array(schemaVoce).max(MAX_RIGHE),
  rifinitura: schemaRifinitura.default({}),
  nome: z.string().trim().min(1).max(120).optional(),
  note: schemaNote.default({}),
  miniatura: z.string().max(90_000).regex(/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/).nullable().default(null),
  correggi: z.uuid().optional(),
});
export type PastoInviato = z.input<typeof schema>;

const errore = (messaggio: string, status: number) => Response.json({ errore: messaggio }, { status });

/** Salva o corregge un pasto. Il browser dice cosa e quanto: nutrienti, ormoni e voto si calcolano qui. */
export async function POST(request: Request) {
  if (!(await utente())) return errore("La sessione è scaduta. Accedi di nuovo.", 401);
  const dati = schema.safeParse(await request.json().catch(() => null));
  if (!dati.success) return errore("Il pasto non è valido. Ricarica la pagina e riprova.", 400);
  const { slot, giorno, ora, voci, rifinitura, note, miniatura, correggi } = dati.data;
  if (giorno > oggi()) return errore("Non si può salvare un pasto di domani.", 400);

  const righe = risolvi(voci, prodotto);
  const esatti = Object.keys(rifinitura.esatti ?? {}).length > 0;
  if (righe.length === 0 && !esatti) return errore("Il piatto è vuoto: aggiungi almeno un alimento.", 400);

  const p = await profilo();
  const nutrienti = totali(righe, rifinitura);
  const a = analizza(nutrienti, momentoDi(slot, ora), p.sesso, p.zone, p.eta);

  const { data, error } = await (await db()).rpc("save_meal", {
    p_id: correggi ?? null,
    p_meal: {
      logged_date: giorno,
      meal_slot: slot,
      logged_at: daRoma(giorno, ora).toISOString(),
      name: dati.data.nome ?? nomePasto(righe),
      notes: note,
      modifiers_json: rifinitura,
      nutrients_json: nutrienti,
      hormone_snapshot_json: a.ormoni,
      face_snapshot_json: a.aree,
      total_score: a.punteggio,
      thumbnail: miniatura,
    },
    p_items: righe.map((r) => ({
      food_id: r.id,
      custom_name: r.id && r.categoria ? null : r.nome,
      quantity_grams: Math.round(r.grammi * 10) / 10,
      household_anchor_label: misuraDi(r)?.slice(0, 60) ?? null,
      modifiers_json: r.categoria ? {} : { per100: r.per100 },
    })),
  });
  if (error) {
    if (error.code === "P0002") return errore("Questo pasto non c’è più nel diario.", 404);
    console.error("save_meal", error.code, error.message);
    return errore("Pasto non salvato. Riprova.", 500);
  }
  revalidatePath("/", "layout");
  return Response.json({ id: data as string });
}
