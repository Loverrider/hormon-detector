/** Molla con massa, integrata a passi fissi: lo stesso movimento a 60 e a 120 Hz. */
export type Molla = { x: number; v: number };
export const RILASCIO = { rigidita: 420, freno: 30, massa: 0.8 };

const PASSO = 1 / 480;

export function avanza(m: Molla, meta: number, secondi: number, { rigidita, freno, massa } = RILASCIO): Molla {
  let { x, v } = m;
  // Una scheda rimasta in secondo piano non deve recuperare minuti di moto.
  for (let t = Math.min(secondi, 0.064); t > 0; t -= PASSO) {
    const dt = Math.min(PASSO, t);
    v += ((-rigidita * (x - meta) - freno * v) / massa) * dt;
    x += v * dt;
  }
  return { x, v };
}

export const ferma = (m: Molla, meta: number, precisione = 0.0008) => Math.abs(m.x - meta) < precisione && Math.abs(m.v) < precisione * 20;

/** Oltre il bordo si avanza sempre meno: più si tira, più resiste. `limite` è il massimo raggiungibile. */
export function elastico(x: number, min: number, max: number, limite = 0.42): number {
  const fuori = x < min ? x - min : x > max ? x - max : 0;
  if (!fuori) return x;
  const resta = limite * (1 - 1 / (Math.abs(fuori) / limite + 1));
  return (fuori < 0 ? min : max) + Math.sign(fuori) * resta;
}

/** Quanto si allunga e si schiaccia una goccia che corre. `v` in voci al secondo. */
export function deforma(v: number): { sx: number; sy: number } {
  const quanto = Math.min(1, Math.abs(v) / 14);
  return { sx: 1 + 0.14 * quanto, sy: 1 - 0.1 * quanto };
}
