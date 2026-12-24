// L'app è in italiano: giorni e orari sono sempre quelli di Roma, anche se il server è in UTC.
const TZ = "Europe/Rome";

const chiave = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ });
const lunga = new Intl.DateTimeFormat("it-IT", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
const oraFmt = new Intl.DateTimeFormat("it-IT", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

/** AAAA-MM-GG */
export const giorno = (d: Date) => chiave.format(d);
export const ora = (d: Date) => oraFmt.format(d);

export const eGiorno = (x: unknown): x is string =>
  typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x)) && new Date(x).toISOString().startsWith(x);

/** Il giorno n giorni dopo (o prima, con n negativo). */
export const spostaGiorno = (g: string, n: number): string => {
  const d = new Date(`${g}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** I sette giorni, da lunedì a domenica, della settimana che contiene quel giorno. */
export function settimana(g: string): string[] {
  const lunedi = spostaGiorno(g, -((new Date(`${g}T12:00:00Z`).getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => spostaGiorno(lunedi, i));
}

/** Giorno e ora di Roma, "2026-12-24" e "13:05", come istante preciso. */
export function daRoma(g: string, hhmm: string): Date {
  const finto = new Date(`${g}T${hhmm}:00Z`);
  // Di quanto Roma è avanti in quell'istante: si guarda che ore segna e si toglie la differenza.
  const segna = (d: Date) => Date.parse(`${giorno(d)}T${ora(d)}:00Z`) - d.getTime();
  const prova = new Date(finto.getTime() - segna(finto));
  return new Date(finto.getTime() - segna(prova));
}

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

/** "Giovedì 24", per le intestazioni. */
const conNumero = new Intl.DateTimeFormat("it-IT", { timeZone: "UTC", weekday: "long", day: "numeric" });
export const giornoBreve = (g: string): string => {
  const s = conNumero.format(new Date(`${g}T12:00:00Z`));
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const delMese = new Intl.DateTimeFormat("it-IT", { timeZone: "UTC", month: "long", year: "numeric" });
export const meseDi = (g: string): string => delMese.format(new Date(`${g}T12:00:00Z`));
