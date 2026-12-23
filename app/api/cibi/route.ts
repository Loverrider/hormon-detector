import { cercaProdotti } from "@/lib/prodotti";
import { utente } from "@/lib/supabase";

/** Cerca fra i prodotti confezionati. Solo per chi ha fatto l'accesso, come tutto il resto. */
export async function GET(request: Request) {
  if (!(await utente())) return Response.json({ errore: "La sessione è scaduta. Accedi di nuovo." }, { status: 401 });
  const q = new URL(request.url).searchParams.get("q") ?? "";
  return Response.json({ prodotti: cercaProdotti(q) }, { headers: { "Cache-Control": "private, max-age=3600" } });
}
