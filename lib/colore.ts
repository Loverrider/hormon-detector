/**
 * Cinque gradini, come un semaforo: rosso, arancio, grigio, verde chiaro, verde.
 * Il lato positivo tende all'azzurro per restare distinguibile a chi è daltonico,
 * e il colore è sempre accompagnato da un segno e da un titolo.
 */
const GRADINI = ["#ff5148", "#ff9d5c", "#8f9498", "#86dcc6", "#2ccfa2"] as const;

/** Colore di un valore da -100 a +100. Le soglie sono quelle di giudizio(). */
export const colore = (v: number): string =>
  GRADINI[v >= 45 ? 4 : v >= 12 ? 3 : v > -12 ? 2 : v > -45 ? 1 : 0];

/** Colore di un punteggio 0-100. Le soglie sono quelle di giudizioPunteggio(). */
export const colorePunteggio = (p: number): string =>
  GRADINI[p >= 75 ? 4 : p >= 60 ? 3 : p >= 45 ? 2 : p >= 30 ? 1 : 0];

/** Le stesse soglie, per disegnare la scala del punteggio. */
export const SCALA = GRADINI.map((c, i) => ({ colore: c, ampiezza: [30, 15, 15, 15, 25][i] }));

export const conSegno = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : "0");

export const num = (v: number, decimali = 0) =>
  v.toLocaleString("it-IT", { maximumFractionDigits: decimali });
