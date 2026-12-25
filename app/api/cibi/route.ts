import { cercaProdotti } from "@/lib/prodotti";
import { utente } from "@/lib/supabase";

/** Cerca fra i prodotti confezionati. Solo per chi ha fatto l'accesso, come tutto il resto. */
export async function GET(request: Request) {
  if (!(await utente())) return Response.json({ errore: "La sessione è scaduta. Accedi di nuovo." }, { status: 401 });
  const params = new URL(request.url).searchParams;
  const q = params.get("q") ?? "";
  const raw = Number(params.get("limit"));
  const limit = Number.isInteger(raw) && raw >= 1 && raw <= 24 ? raw : 6;
  return Response.json({ prodotti: cercaProdotti(q, limit) }, { headers: { "Cache-Control": "private, max-age=3600" } });
}
