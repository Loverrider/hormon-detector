/**
 * Conti sulla superficie del volto: li usano il sito e `scripts/volto.mjs`, che prepara `public/volto.bin`.
 * Solo array tipizzati: con Map e Set lo stesso conto bloccava la pagina per un quarto di secondo.
 */

/** Un passo di Loop: ogni triangolo diventa quattro e la superficie si liscia. */
export function suddividi(t: Uint16Array, n: number) {
  // Spigoli: i due estremi, uno o due vertici opposti (-1 se manca), e una lista per estremo minore.
  const sa = new Int32Array(t.length);
  const sb = new Int32Array(t.length);
  const o1 = new Int32Array(t.length);
  const o2 = new Int32Array(t.length).fill(-1);
  const testa = new Int32Array(n).fill(-1);
  const dopo = new Int32Array(t.length);
  const suo = new Int32Array(t.length); // lo spigolo di ogni lato di triangolo
  let quanti = 0;
  for (let i = 0; i < t.length; i++) {
    const g = i - (i % 3);
    const x = t[i];
    const y = t[g + ((i + 1) % 3)];
    const a = Math.min(x, y);
    const b = Math.max(x, y);
    let e = testa[a];
    while (e >= 0 && sb[e] !== b) e = dopo[e];
    if (e >= 0) o2[e] = t[g + ((i + 2) % 3)];
    else {
      e = quanti++;
      sa[e] = a;
      sb[e] = b;
      o1[e] = t[g + ((i + 2) % 3)];
      dopo[e] = testa[a];
      testa[a] = e;
    }
    suo[i] = e;
  }

  const nt = new Uint16Array(t.length * 4);
  for (let i = 0, j = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
    const [ab, bc, ca] = [n + suo[i], n + suo[i + 1], n + suo[i + 2]];
    for (const v of [a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca]) nt[j++] = v;
  }

  const nGiro = new Uint8Array(n);
  const nBordo = new Uint8Array(n);
  for (let e = 0; e < quanti; e++) {
    nGiro[sa[e]]++;
    nGiro[sb[e]]++;
    if (o2[e] < 0) {
      nBordo[sa[e]]++;
      nBordo[sb[e]]++;
    }
  }

  /** Il passo è lineare: vale per le posizioni e, con gli stessi pesi, per gli spostamenti. */
  const applica = (p: Float32Array): Float32Array => {
    const out = new Float32Array((n + quanti) * 3);
    const giro = new Float32Array(n * 3); // somma dei vicini
    const bordo = new Float32Array(n * 3); // solo quelli lungo il bordo aperto
    for (let e = 0; e < quanti; e++) {
      const [a, b, c, d] = [sa[e] * 3, sb[e] * 3, o1[e] * 3, o2[e] * 3];
      for (let k = 0; k < 3; k++) {
        const pa = p[a + k];
        const pb = p[b + k];
        giro[a + k] += pb;
        giro[b + k] += pa;
        if (d < 0) {
          bordo[a + k] += pb;
          bordo[b + k] += pa;
          out[(n + e) * 3 + k] = (pa + pb) * 0.5;
        } else out[(n + e) * 3 + k] = (pa + pb) * 0.375 + (p[c + k] + p[d + k]) * 0.125;
      }
    }
    for (let v = 0; v < n; v++) {
      const aperto = nBordo[v] === 2;
      const m = aperto ? 2 : nGiro[v];
      const beta = aperto ? 0.125 : m === 3 ? 0.1875 : 0.375 / m;
      for (let k = v * 3; k < v * 3 + 3; k++) out[k] = p[k] + ((aperto ? bordo[k] : giro[k]) - m * p[k]) * beta;
    }
    return out;
  };
  return { triangoli: nt, quanti: n + quanti, applica };
}

export function normali(p: Float32Array, t: Uint16Array): Float32Array {
  const n = new Float32Array(p.length);
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i] * 3, t[i + 1] * 3, t[i + 2] * 3];
    const [ux, uy, uz] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]];
    const [vx, vy, vz] = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]];
    const [x, y, z] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (const q of [a, b, c]) {
      n[q] += x;
      n[q + 1] += y;
      n[q + 2] += z;
    }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l;
    n[i + 1] /= l;
    n[i + 2] /= l;
  }
  return n;
}

/** Le deformazioni nel file, in ordine. */
export const FORME = ["gonfio", "asciutto", "borse", "mento"] as const;
/** Il file tiene gli interi: diviso questo numero si torna alle misure del volto. */
export const PASSO = 16000;

export type Testa = {
  p: Float32Array;
  t: Uint16Array;
  forme: Float32Array[];
  /** Quanta luce arriva a ogni punto della superficie già suddivisa, 0-255. */
  luce: Uint8Array;
  /** Occhio sinistro: centro e raggio. Il destro è specchiato. */
  occhio: [number, number, number, number];
};

/** Legge `volto.bin`: intestazione di interi, poi posizioni, triangoli, spostamenti sparsi e luce. */
export function leggiTesta(b: ArrayBuffer): Testa {
  const testa = new Uint32Array(b, 0, 3 + FORME.length);
  const [n, nt, nl] = testa;
  let dove = testa.byteLength;
  const interi = (quanti: number) => {
    const a = new Int16Array(b, dove, quanti);
    dove += a.byteLength;
    return a;
  };
  const occhio = Array.from(interi(4), (x) => x / PASSO) as Testa["occhio"];
  const p = Float32Array.from(interi(n * 3), (x) => x / PASSO);
  const t = new Uint16Array(b, dove, nt);
  dove += t.byteLength;
  const forme = FORME.map((_, i) => {
    const mossi = testa[3 + i];
    const chi = interi(mossi);
    const quanto = interi(mossi * 3);
    const d = new Float32Array(n * 3);
    for (let j = 0; j < mossi; j++) for (let k = 0; k < 3; k++) d[chi[j] * 3 + k] = quanto[j * 3 + k] / PASSO;
    return d;
  });
  return { p, t, forme, luce: new Uint8Array(b, dove, nl), occhio };
}
