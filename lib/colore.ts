/**
 * Colore di un valore da -100 a +100: rosso, grigio al centro, verde acqua.
 * La coppia #ff5d52 / #35d6b0 resta distinguibile per chi è daltonico (ΔE 12,5),
 * e ogni colore è sempre accompagnato da segno e testo.
 */
export function colore(v: number): string {
  const a = Math.min(100, Math.abs(v));
  const quota = a < 12 ? a * 1.5 : Math.min(100, 42 + a * 0.95);
  return `color-mix(in oklab, ${v >= 0 ? "#35d6b0" : "#ff5d52"} ${Math.round(quota)}%, #7d868c)`;
}

/** Il punteggio 0-100 sulla stessa scala -100…+100. */
export const daPunteggio = (p: number) => Math.max(-100, Math.min(100, (p - 50) * 3));

export const conSegno = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : "0");

export const num = (v: number, decimali = 0) =>
  v.toLocaleString("it-IT", { maximumFractionDigits: decimali });
