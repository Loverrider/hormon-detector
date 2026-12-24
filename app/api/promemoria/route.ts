import { SLOT, SLOT_NOME } from "@/lib/slot";
import { utente } from "@/lib/supabase";

/** Un file di calendario con un avviso al giorno per ogni pasto scelto: lo apre il calendario del telefono. */
export async function GET(request: Request) {
  if (!(await utente())) return Response.json({ errore: "La sessione è scaduta. Accedi di nuovo." }, { status: 401 });
  const p = new URL(request.url).searchParams;
  const scelti = SLOT.flatMap((slot) => {
    const ora = p.get(slot) ?? "";
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(ora) ? [{ slot, ora: ora.replace(":", "") }] : [];
  });
  if (scelti.length === 0) return Response.json({ errore: "Scegli almeno un pasto." }, { status: 400 });
  const adesso = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const righe = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Hormon Detector//Promemoria//IT", "CALSCALE:GREGORIAN",
    ...scelti.flatMap(({ slot, ora }) => [
      "BEGIN:VEVENT", `UID:${slot}@hormon-detector`, `DTSTAMP:${adesso}`,
      // Ora senza fuso: vale quella del telefono, ovunque sia.
      `DTSTART:${adesso.slice(0, 8)}T${ora}00`, "DURATION:PT5M", "RRULE:FREQ=DAILY",
      `SUMMARY:Segna ${slot === "colazione" || slot === "merenda" || slot === "cena" ? "la" : "il"} ${SLOT_NOME[slot].toLowerCase()}`, "TRANSP:TRANSPARENT",
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Hormon Detector", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT",
    ]),
    "END:VCALENDAR", "",
  ];
  return new Response(righe.join("\r\n"), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="promemoria-pasti.ics"', "Cache-Control": "private, no-store" },
  });
}
