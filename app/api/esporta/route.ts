import { num } from "@/lib/colore";
import { tuttiIPasti } from "@/lib/pasti";
import { misuraDi } from "@/lib/piatto";
import { SLOT_NOME } from "@/lib/slot";
import { profilo, utente } from "@/lib/supabase";

/** Una cella che comincia con = + - @ in un foglio di calcolo diventerebbe una formula. */
const cella = (x: string | number) => {
  const s = typeof x === "number" ? num(x, 1).replace(/\./g, "") : /^[=+\-@\t\r]/.test(x) ? `'${x}` : x;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Tutto il diario in un file: CSV per i fogli di calcolo, JSON completo. */
export async function GET(request: Request) {
  const u = await utente();
  if (!u) return Response.json({ errore: "La sessione è scaduta. Accedi di nuovo." }, { status: 401 });
  const csv = new URL(request.url).searchParams.get("formato") === "csv";
  const pasti = await tuttiIPasti();
  const testa = (tipo: string, nome: string) => ({
    "Content-Type": `${tipo}; charset=utf-8`, "Content-Disposition": `attachment; filename="${nome}"`, "Cache-Control": "private, no-store",
  });
  if (!csv) {
    const p = await profilo();
    const corpo = { esportato: new Date().toISOString(), email: u.email, profilo: p, pasti: pasti.map((x) => ({ ...x, miniatura: undefined })) };
    return new Response(JSON.stringify(corpo, null, 2), { headers: testa("application/json", "diario-hormon-detector.json") });
  }
  const righe = [
    ["Data", "Pasto", "Ora", "Nome", "Voto", "Alimenti", "Calorie", "Proteine g", "Carboidrati g", "Zuccheri aggiunti g", "Grassi g", "Sale g"],
    ...pasti.map((m) => [
      m.giorno, SLOT_NOME[m.slot], m.ora, m.nome, m.voto,
      m.righe.map((r) => `${r.nome} ${num(r.grammi)} g${misuraDi(r) ? ` (${misuraDi(r)})` : ""}`).join(", "),
      m.nutrienti.kcal, m.nutrienti.protein, m.nutrienti.carbs, m.nutrienti.freeSugar, m.nutrienti.fat, m.nutrienti.salt,
    ]),
  ];
  // Il segno all'inizio dice a Excel che il file è in UTF-8; il punto e virgola è il separatore dei fogli in italiano.
  return new Response(`\ufeff${righe.map((r) => r.map(cella).join(";")).join("\r\n")}\r\n`, { headers: testa("text/csv", "diario-hormon-detector.csv") });
}
