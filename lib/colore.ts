/**
 * Tre colori e un grigio: verde a favore, arancio attenzione, rosso contro, grigio fermo.
 * Il verde tende all'azzurro per restare distinguibile a chi è daltonico, e il colore è sempre
 * accompagnato da un segno, un numero o una parola.
 */
export const VERDE = "#2ccfa2";
export const ARANCIO = "#ff9d5c";
export const ROSSO = "#ff5148";
export const GRIGIO = "#8f9398";

/** Colore di un valore da -100 a +100. Le soglie sono quelle di giudizio(). */
export const colore = (v: number): string => (v >= 12 ? VERDE : v > -12 ? GRIGIO : v > -45 ? ARANCIO : ROSSO);

/** Colore di un voto 0-100, come un semaforo. I confini sono quelli di giudizioPunteggio(): buono, nella media, scarso. */
export const colorePunteggio = (p: number): string => (p >= 60 ? VERDE : p >= 45 ? ARANCIO : ROSSO);

/** Le stesse soglie, per disegnare la scala del voto. */
export const SCALA = [
  { colore: ROSSO, ampiezza: 45 },
  { colore: ARANCIO, ampiezza: 15 },
  { colore: VERDE, ampiezza: 40 },
];

export const conSegno = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : "0");

export const num = (v: number, decimali = 0) =>
  v.toLocaleString("it-IT", { maximumFractionDigits: decimali });
