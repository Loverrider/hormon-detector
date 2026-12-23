/**
 * Prepara `public/volto.bin`, la testa del sito, dai dati di MakeHuman (CC0):
 *   git clone --depth 1 https://github.com/makehumancommunity/makehuman
 *   node scripts/volto.mjs makehuman/makehuman/data
 * È la media di sei volti di base, non il viso di qualcuno.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FORME, leggiTesta, normali, PASSO, suddividi } from "../lib/volto-rete.ts";

const dati = process.argv[2];
if (!dati) throw new Error("Manca la cartella data di MakeHuman");

const punti = [];
const facce = [];
const occhi = new Set();
let gruppo = "";
for (const riga of readFileSync(join(dati, "3dobjs/base.obj"), "utf8").split("\n")) {
  const [tipo, ...resto] = riga.trim().split(/\s+/);
  if (tipo === "v") punti.push(resto.map(Number));
  else if (tipo === "g") gruppo = resto[0];
  else if (tipo === "f") {
    const f = resto.map((x) => Number(x.split("/")[0]) - 1);
    if (gruppo === "body") facce.push(f);
    if (gruppo === "helper-l-eye") f.forEach((i) => occhi.add(i));
  }
}

const bersaglio = (nome) =>
  readFileSync(join(dati, "targets", `${nome}.target`), "utf8")
    .split("\n")
    .filter((r) => r && !r.startsWith("#"))
    .map((r) => r.trim().split(/\s+/).map(Number));
const sposta = (dove, nome, quanto) => {
  for (const [i, x, y, z] of bersaglio(nome)) [x, y, z].forEach((d, k) => (dove[i][k] += d * quanto));
};

// Volto medio: tre origini in parti uguali, tratti più maschili che femminili.
for (const [sesso, peso] of [["male", 0.8], ["female", 0.2]]) {
  for (const o of ["african", "asian", "caucasian"]) sposta(punti, `macrodetails/${o}-${sesso}-young`, peso / 3);
  sposta(punti, `macrodetails/universal-${sesso}-young-averagemuscle-averageweight`, peso);
}

const due = (nome, quanto) => [[nome.replace("*", "l"), quanto], [nome.replace("*", "r"), quanto]];
const RICETTE = {
  gonfio: [["head/head-fat-incr", 0.75], ...due("cheek/*-cheek-volume-incr", 0.6)],
  asciutto: [["head/head-fat-decr", 0.6], ...due("cheek/*-cheek-volume-decr", 0.45)],
  borse: [...due("eyes/*-eye-bag-incr", 1), ...due("eyes/*-eye-bag-out", 0.5)],
  mento: [["neck/neck-double-incr", 0.9]],
};
const spostamenti = FORME.map((f) => {
  const d = punti.map(() => [0, 0, 0]);
  for (const [nome, quanto] of RICETTE[f]) sposta(d, nome, quanto);
  return d;
});

// Solo testa e collo.
const mento = 6.53; // nel file: mento a -1, occhi a 0, cima della testa a 0,92
const tieni = facce.filter((f) => f.every((i) => punti[i][1] > 5.8 && Math.abs(punti[i][0]) < 1.35));
const sopra = Math.max(...punti.map((p) => p[1]));
const centro = [0, (sopra + mento) / 2, 0.45];
const scala = 2 / (sopra - mento);
const nuovi = new Map();
const chi = (i) => nuovi.get(i) ?? (nuovi.set(i, nuovi.size), nuovi.size - 1);
const triangoli = tieni.flatMap(([a, b, c, d]) => (d === undefined ? [a, b, c] : [a, b, c, a, c, d])).map(chi);
const vecchi = [...nuovi.keys()];
const intero = (x) => Math.max(-32768, Math.min(32767, Math.round(x * PASSO)));
const base = Int16Array.from(vecchi.flatMap((i) => punti[i].map((x, k) => intero((x - centro[k]) * scala))));

const tondo = [...occhi].map((i) => punti[i]);
const lim = (k) => [Math.min(...tondo.map((p) => p[k])), Math.max(...tondo.map((p) => p[k]))];
const [ox, oy, oz] = [0, 1, 2].map(lim);
const occhio = Int16Array.from([
  ...[ox, oy, oz].map(([a, b], k) => intero(((a + b) / 2 - centro[k]) * scala)),
  intero(((oy[1] - oy[0]) / 2) * scala),
]);

/** Occlusione: da tante direzioni si guarda quali punti restano in vista. */
function occlusione(p, t, direzioni = 400, lato = 700) {
  const n = normali(p, t);
  const quanti = p.length / 3;
  const presa = new Float32Array(quanti);
  const tot = new Float32Array(quanti);
  const buio = new Float32Array(lato * lato);
  const [sx, sy, sz] = [0, 1, 2].map(() => new Float32Array(quanti));
  for (let d = 0; d < direzioni; d++) {
    const y = 1 - (2 * (d + 0.5)) / direzioni;
    const r = Math.sqrt(1 - y * y);
    const a = d * 2.399963;
    const w = [r * Math.cos(a), y, r * Math.sin(a)];
    const u = Math.abs(y) < 0.9 ? [w[2] / r, 0, -w[0] / r] : [1, 0, 0].map((x, k) => (x - w[0] * w[k]) / Math.hypot(1 - w[0] ** 2, w[0] * w[1], w[0] * w[2]));
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    for (let i = 0; i < quanti; i++) {
      const [x, q, z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
      sx[i] = ((x * u[0] + q * u[1] + z * u[2]) / 4.4 + 0.5) * lato;
      sy[i] = ((x * v[0] + q * v[1] + z * v[2]) / 4.4 + 0.5) * lato;
      sz[i] = x * w[0] + q * w[1] + z * w[2];
    }
    buio.fill(-9);
    for (let i = 0; i < t.length; i += 3) {
      const [A, B, C] = [t[i], t[i + 1], t[i + 2]];
      const area = (sx[B] - sx[A]) * (sy[C] - sy[A]) - (sx[C] - sx[A]) * (sy[B] - sy[A]);
      if (Math.abs(area) < 1e-6) continue;
      const x1 = Math.min(lato - 1, Math.ceil(Math.max(sx[A], sx[B], sx[C])));
      const y1 = Math.min(lato - 1, Math.ceil(Math.max(sy[A], sy[B], sy[C])));
      for (let Y = Math.max(0, Math.floor(Math.min(sy[A], sy[B], sy[C]))); Y <= y1; Y++) {
        for (let X = Math.max(0, Math.floor(Math.min(sx[A], sx[B], sx[C]))); X <= x1; X++) {
          const b1 = ((X - sx[A]) * (sy[C] - sy[A]) - (sx[C] - sx[A]) * (Y - sy[A])) / area;
          const b2 = ((sx[B] - sx[A]) * (Y - sy[A]) - (X - sx[A]) * (sy[B] - sy[A])) / area;
          if (b1 < 0 || b2 < 0 || b1 + b2 > 1) continue;
          const z = sz[A] + b1 * (sz[B] - sz[A]) + b2 * (sz[C] - sz[A]);
          if (z > buio[Y * lato + X]) buio[Y * lato + X] = z;
        }
      }
    }
    for (let i = 0; i < quanti; i++) {
      const cos = n[i * 3] * w[0] + n[i * 3 + 1] * w[1] + n[i * 3 + 2] * w[2];
      if (cos <= 0.05) continue;
      tot[i] += cos;
      const X = Math.min(lato - 1, Math.max(0, Math.round(sx[i])));
      const Y = Math.min(lato - 1, Math.max(0, Math.round(sy[i])));
      if (sz[i] > buio[Y * lato + X] - 0.018) presa[i] += cos;
    }
  }
  return Uint8Array.from(presa, (x, i) => Math.round((255 * x) / (tot[i] || 1)));
}
const quanti = vecchi.length;
const passo = suddividi(Uint16Array.from(triangoli), quanti);
const luce = occlusione(passo.applica(Float32Array.from(base, (x) => x / PASSO)), passo.triangoli);

const sparsi = spostamenti.map((d) => {
  const mossi = vecchi.flatMap((i, j) => {
    const q = d[i].map((x) => intero(x * scala));
    return q.some(Boolean) ? [[j, q]] : [];
  });
  return { chi: Int16Array.from(mossi, ([j]) => j), quanto: Int16Array.from(mossi.flatMap(([, q]) => q)) };
});
const pezzi = [
  Uint32Array.from([quanti, triangoli.length, luce.length, ...sparsi.map((s) => s.chi.length)]),
  occhio, base, Uint16Array.from(triangoli), ...sparsi.flatMap((s) => [s.chi, s.quanto]), luce,
];
const file = Buffer.concat(pezzi.map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength)));
writeFileSync(new URL("../public/volto.bin", import.meta.url), file);
const riletto = leggiTesta(new Uint8Array(file).buffer);
console.log(`${quanti} punti, ${triangoli.length / 3} triangoli, ${(file.length / 1024).toFixed(0)} KB; mossi: ${sparsi.map((s) => s.chi.length)}; occhio ${riletto.occhio}`);
