// L'app è in italiano: giorni e orari sono sempre quelli di Roma, anche se il server è in UTC.
const TZ = "Europe/Rome";

const chiave = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ });
const lunga = new Intl.DateTimeFormat("it-IT", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
const oraFmt = new Intl.DateTimeFormat("it-IT", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

/** AAAA-MM-GG */
export const giorno = (d: Date) => chiave.format(d);
export const ora = (d: Date) => oraFmt.format(d);

/** Gli ultimi n giorni, dal più vecchio a oggi. */
export function ultimiGiorni(n: number, oggi = new Date()): string[] {
  const [a, m, g] = giorno(oggi).split("-").map(Number);
  return Array.from({ length: n }, (_, i) =>
    new Date(Date.UTC(a, m - 1, g - (n - 1 - i))).toISOString().slice(0, 10),
  );
}

export function nomeGiorno(g: string): string {
  const [ieri, oggi] = ultimiGiorni(2);
  if (g === oggi) return "Oggi";
  if (g === ieri) return "Ieri";
  const s = lunga.format(new Date(`${g}T12:00:00Z`));
  return s.charAt(0).toUpperCase() + s.slice(1);
}
