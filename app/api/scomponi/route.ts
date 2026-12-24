import { type Foto, leggiConAI } from "@/lib/ai";
import { leggiTesto, PER_NOME, riconosci } from "@/lib/foods";
import { type Riga, rigaDaCibo, rigaLibera, sanitize100 } from "@/lib/piatto";
import { eSlot } from "@/lib/slot";
import { db, utente } from "@/lib/supabase";

export const maxDuration = 60;

const MAX_FOTO = 3_500_000;
const TIPI = ["image/jpeg", "image/png", "image/webp"] as const;

const errore = (messaggio: string, status: number) => Response.json({ errore: messaggio }, { status });

/** Lo stesso alimento scritto due volte diventa una riga sola. */
const unisci = (righe: Riga[]): Riga[] => {
  const per = new Map<string, Riga>();
  for (const r of righe) {
    const gia = per.get(r.chiave);
    per.set(r.chiave, gia ? { ...gia, grammi: gia.grammi + r.grammi } : r);
  }
  return [...per.values()];
};

/** Divide un pasto scritto o fotografato in righe, una per ingrediente, tutte da controllare e correggere. */
export async function POST(request: Request) {
  if (!(await utente())) return errore("La sessione è scaduta. Accedi di nuovo.", 401);
  const form = await request.formData().catch(() => null);
  if (!form) return errore("Richiesta non valida.", 400);

  const testo = String(form.get("testo") ?? "").trim().slice(0, 1200);
  const slot = form.get("slot");
  if (!eSlot(slot)) return errore("Scegli il momento del pasto.", 400);

  let foto: Foto | undefined;
  const file = form.get("foto");
  if (file instanceof File && file.size > 0) {
    const tipo = TIPI.find((t) => t === file.type);
    if (!tipo) return errore("Usa una foto JPG, PNG o WebP.", 400);
    if (file.size > MAX_FOTO) return errore("La foto è troppo grande.", 413);
    foto = { data: Buffer.from(await file.arrayBuffer()).toString("base64"), mediaType: tipo };
  }
  if (!testo && !foto) return errore("Scrivi cosa hai mangiato o aggiungi una foto.", 400);

  // Se l'archivio capisce tutto il testo, l'AI non serve.
  const letto = testo ? leggiTesto(testo) : null;
  const note = (letto?.voci ?? []).map((v) => rigaDaCibo(PER_NOME.get(v.nome)!, v.grammi));
  if (!foto && letto && letto.voci.length > 0 && letto.ignoti.length === 0) return Response.json({ righe: unisci(note), ignoti: [] });

  const { data: consentito } = await (await db()).rpc("consume_ai");
  const esito = consentito === true ? await leggiConAI({ testo, momento: slot, foto }) : null;
  if (esito?.ok) {
    const l = esito.lettura;
    const righe = l.alimenti.map((a) => {
      // L'archivio vince quando parla dello stesso cibo. Se le calorie sono lontane l'AI pensava ad altro: crudo e cotto, per esempio.
      const cibo = riconosci(a.nome);
      const simile = cibo && Math.abs(cibo.per100.kcal - a.per100.kcal) <= Math.max(40, cibo.per100.kcal * 0.35);
      return simile ? rigaDaCibo(cibo, a.grammi) : rigaLibera(a.nome, a.grammi, sanitize100(a.per100));
    });
    return Response.json({ nome: l.nome, righe: unisci(righe), ignoti: [], note: { commento: l.commento, consigli: l.consigli, sicurezza: l.sicurezza } });
  }

  // Senza AI restano le parole che l'archivio conosce; le altre si dicono, non si perdono in silenzio.
  if (note.length > 0) return Response.json({ righe: unisci(note), ignoti: letto!.ignoti });
  if (esito && esito.motivo === "non_cibo") return errore("Non vedo cibo. Prova un’altra foto o scrivi il piatto.", 422);
  if (consentito === false) return errore("Letture AI finite per oggi. Cerca gli ingredienti uno per uno.", 429);
  return errore(foto && !testo ? "Ora non riesco a leggere la foto. Cerca gli ingredienti uno per uno." : "Non lo riconosco. Cerca gli ingredienti uno per uno.", 422);
}
