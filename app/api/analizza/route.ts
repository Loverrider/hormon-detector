import { z } from "zod";
import { type Foto, leggiConAI } from "@/lib/ai";
import { leggiTesto } from "@/lib/foods";
import { risolvi, schemaVoci, type VoceInviata } from "@/lib/pasto";
import { prodotto } from "@/lib/prodotti";
import { applyManual, EMPTY, MANUALI, type ManualKey, MOMENTI, type Momento, type Nutrients } from "@/lib/nutrients";
import { db, type Note, type Pasto, utente } from "@/lib/supabase";

export const maxDuration = 60;

const MAX_FOTO = 3_500_000;
const TIPI = ["image/jpeg", "image/png", "image/webp"] as const;

const schemaManuali = z.partialRecord(
  z.enum(MANUALI.map((m) => m.key) as [ManualKey, ...ManualKey[]]),
  z.number().nonnegative(),
);

const errore = (messaggio: string, status: number) => Response.json({ errore: messaggio }, { status });

const maiuscola = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export async function POST(request: Request) {
  const u = await utente();
  if (!u) return errore("La sessione è scaduta. Accedi di nuovo.", 401);

  const form = await request.formData().catch(() => null);
  if (!form) return errore("Richiesta non valida.", 400);

  const testo = String(form.get("testo") ?? "").trim().slice(0, 1200);
  const momento = String(form.get("momento")) as Momento;
  if (!MOMENTI.includes(momento)) return errore("Scegli il momento del pasto.", 400);

  let grezzi: unknown;
  try {
    grezzi = JSON.parse(String(form.get("manuali") ?? "{}"));
  } catch {
    return errore("Le quantità inserite non sono valide.", 400);
  }
  const manuali = schemaManuali.safeParse(grezzi);
  if (!manuali.success) return errore("Le quantità inserite non sono valide.", 400);
  const haManuali = Object.keys(manuali.data).length > 0;

  let voci: VoceInviata[];
  try {
    voci = schemaVoci.parse(JSON.parse(String(form.get("voci") ?? "[]")));
  } catch {
    return errore("Gli alimenti inseriti non sono validi.", 400);
  }

  let foto: Foto | undefined;
  const file = form.get("foto");
  if (file instanceof File && file.size > 0) {
    const tipo = TIPI.find((t) => t === file.type);
    if (!tipo) return errore("Usa una foto JPG, PNG o WebP.", 400);
    if (file.size > MAX_FOTO) return errore("La foto è troppo grande.", 413);
    foto = { data: Buffer.from(await file.arrayBuffer()).toString("base64"), mediaType: tipo };
  }
  if (!testo && !foto && !haManuali && voci.length === 0) return errore("Scrivi cosa hai mangiato o aggiungi una foto.", 400);

  const supabase = await db();
  let nome = "Quantità inserite a mano";
  let nutrienti: Nutrients | null = null;
  let alimenti: Pasto["alimenti"] = [];
  let fonte: Pasto["fonte"] = "manuale";
  let note: Note = {};

  // Le righe corrette dall'utente vincono sulla lettura del testo; i valori vengono sempre dall'archivio.
  const letto = testo ? leggiTesto(testo) : null;
  const locale = voci.length > 0 ? risolvi(voci, prodotto) : letto;
  const daArchivio = () => {
    if (!locale?.voci.length) return false;
    nome = maiuscola((testo.split("\n")[0] || locale.voci.map((v) => v.nome).join(", ")).slice(0, 80));
    nutrienti = locale.nutrienti;
    alimenti = locale.voci;
    fonte = "archivio";
    return true;
  };

  // L'AI serve solo per le foto e per le parole che l'archivio non conosce.
  const serveAI = Boolean(foto) || (testo !== "" && (!letto || letto.ignoti.length > 0));
  if (serveAI) {
    const { data: consentito } = await supabase.rpc("hd_consume_ai");
    const noti = locale?.voci.map((v) => `${v.nome} ${Math.round(v.grammi)} g`).join(", ");
    const descrizione = noti ? `${testo}\nQuantità già riconosciute: ${noti}` : testo;
    const esito = consentito === true ? await leggiConAI({ testo: descrizione, momento, foto }) : null;

    if (esito?.ok) {
      const l = esito.lettura;
      ({ nome, nutrienti, alimenti } = l);
      note = { commento: l.commento, consigli: l.consigli, sicurezza: l.sicurezza };
      fonte = "ai";
    } else if (!daArchivio()) {
      if (!haManuali) {
        if (esito && !esito.ok && esito.motivo === "non_cibo") {
          return errore("Non vedo cibo. Prova un’altra foto o scrivi il piatto.", 422);
        }
        if (consentito === false) {
          return errore("Letture AI finite per oggi. Scrivi gli ingredienti: «pollo 150 g, riso 80 g».", 429);
        }
        return errore(
          foto && !testo
            ? "Ora non riesco a leggere la foto. Scrivi cosa c’è nel piatto."
            : "Non lo riconosco. Scrivi gli ingredienti: «pollo 150 g, riso 80 g».",
          422,
        );
      }
      if (testo) nome = maiuscola(testo.split("\n")[0].slice(0, 80));
    }
  } else daArchivio();

  if (haManuali || !nutrienti) nutrienti = applyManual(nutrienti ?? EMPTY, manuali.data);

  const mini = String(form.get("miniatura") ?? "");
  const miniatura =
    foto && mini.length <= 90_000 && /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(mini) ? mini : null;

  const riga = { nome, descrizione: testo || null, momento, fonte, nutrienti, alimenti, note };
  // Una correzione aggiorna il pasto esistente e tiene la sua foto, se non ne arriva una nuova.
  const correggi = z.uuid().safeParse(form.get("correggi"));
  const { data, error } = await (
    correggi.success
      ? supabase.from("hd_meals").update(miniatura ? { ...riga, miniatura } : riga).eq("id", correggi.data)
      : supabase.from("hd_meals").insert({ ...riga, miniatura })
  )
    .select("id")
    .single();
  if (error) {
    console.error("salvataggio hd_meals", error.code, error.message);
    return errore("Non sono riuscito a salvare il pasto. Riprova.", 500);
  }
  return Response.json({ id: data.id });
}
