import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FORME, leggiTesta, normali, suddividi } from "./volto-rete";

const file = readFileSync(new URL("../public/volto.bin", import.meta.url));
const testa = leggiTesta(new Uint8Array(file).buffer);

describe("testa del volto", () => {
  const n = testa.p.length / 3;
  const { triangoli, quanti, applica } = suddividi(testa.t, n);

  it("il file è intero e sta negli indici a 16 bit", () => {
    expect(Math.max(...testa.t)).toBe(n - 1);
    expect(quanti).toBeLessThan(65536);
    expect(Math.max(...triangoli)).toBe(quanti - 1);
    expect(testa.luce).toHaveLength(quanti); // la luce segue l'ordine dei punti suddivisi
    expect(testa.forme).toHaveLength(FORME.length);
    for (const d of testa.forme) expect(d.some((x) => x !== 0)).toBe(true);
  });

  it("la superficie levigata resta nelle misure e non ha normali rotte", () => {
    const p = applica(testa.p);
    expect(p.every(Number.isFinite)).toBe(true);
    let cima = -Infinity;
    for (let i = 1; i < p.length; i += 3) cima = Math.max(cima, p[i]);
    expect(cima).toBeCloseTo(0.92, 1);
    const m = normali(p, triangoli);
    for (let i = 0; i < m.length; i += 3) expect(Math.hypot(m[i], m[i + 1], m[i + 2])).toBeCloseTo(1, 3);
  });

  it("le guance gonfie allargano il viso", () => {
    const largo = (p: Float32Array) => {
      let x = 0;
      for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 1] + 0.4) < 0.1 && p[i + 2] > 0.2) x = Math.max(x, p[i]);
      return x;
    };
    expect(largo(testa.p.map((x, i) => x + testa.forme[0][i]))).toBeGreaterThan(largo(testa.p) + 0.01);
  });
});
