"use client";

import { colore } from "@/lib/colore";
import { AREAS } from "@/lib/content";
import type { AreaId } from "@/lib/engine";

// Mezzo volto: x = distanza dal centro, y verso il basso, z = sporgenza. L'altra metà è speculare.
const P: Record<string, [x: number, y: number, z: number]> = {
  cima: [0, 16, 34], c1: [44, 24, 30], c2: [82, 50, 14], c3: [100, 94, -10], tempia: [95, 140, -18],
  attacco: [0, 78, 70], a1: [36, 74, 62], a2: [64, 94, 44], a3: [80, 120, 22],
  s0: [15, 143, 78], s1: [40, 131, 76], s2: [71, 141, 46],
  o0: [18, 160, 62], o1: [40, 150, 64], o2: [62, 157, 46], o3: [41, 167, 60],
  occhiaia: [36, 184, 62], zigomo: [68, 187, 56], esterno: [91, 178, 6],
  radice: [0, 150, 76], punta: [0, 206, 112], narice: [16, 210, 80], base: [0, 218, 82],
  incavo: [52, 226, 44], bocca: [27, 241, 66], lab1: [0, 233, 84], lab2: [0, 252, 82],
  orecchio: [87, 214, -4], angolo: [79, 246, 0], m1: [54, 278, 26], m2: [25, 299, 54], mento: [0, 304, 68],
  piega: [22, 267, 66], piega0: [0, 267, 72],
  collo: [48, 336, 4], collo0: [0, 342, 14], trap: [74, 338, -22], spalla: [126, 358, -22], fine: [150, 394, -20],
  petto: [80, 394, 12], petto0: [0, 394, 22],
};

const T: Record<AreaId, string[]> = {
  capelli: ["cima c1 attacco", "c1 a1 attacco", "c1 c2 a1", "c2 a2 a1", "c2 c3 a2", "c3 a3 a2", "c3 tempia a3"],
  pelle: [
    "attacco a1 s0", "a1 s1 s0", "a1 a2 s1", "a2 s2 s1", "a2 a3 s2", "a3 tempia s2", "attacco s0 radice",
    "radice s0 o0", "radice o0 narice", "radice narice punta", "o0 occhiaia narice", "punta narice base",
  ],
  sguardo: ["s0 s1 o1", "s0 o1 o0", "s1 s2 o1", "s2 o2 o1", "o0 o3 occhiaia", "o3 zigomo occhiaia", "o3 o2 zigomo"],
  viso: [
    "s2 tempia esterno", "s2 esterno o2", "o2 esterno zigomo", "zigomo esterno orecchio", "zigomo orecchio incavo",
    "occhiaia zigomo incavo", "occhiaia incavo narice", "narice incavo bocca", "base narice lab1", "narice bocca lab1",
  ],
  mascella: [
    "orecchio angolo incavo", "incavo angolo m1", "incavo m1 bocca", "bocca m1 piega", "piega m1 m2",
    "piega0 piega m2", "piega0 m2 mento", "lab2 bocca piega", "lab2 piega piega0",
  ],
  muscoli: [
    "m2 m1 collo", "m2 collo collo0", "mento m2 collo0", "m1 angolo trap", "m1 trap collo", "collo trap petto",
    "trap spalla petto", "spalla fine petto", "collo petto collo0", "collo0 petto petto0",
  ],
};

const X = 160;
const LATI = [1, -1] as const;
const AREE = ["muscoli", "capelli", "pelle", "viso", "mascella", "sguardo"] as const;
const LUCE = (() => {
  const v = [-0.42, -0.5, 0.76];
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
})();

const punti = (nomi: string, lato: 1 | -1) =>
  nomi.split(" ").map((n) => `${X + lato * P[n][0]},${P[n][1]}`).join(" ");

/** Quanta luce prende una faccia: normale del triangolo contro una luce in alto a sinistra. */
function ombra(nomi: string, lato: 1 | -1): number {
  const [a, b, c] = nomi.split(" ").map((n) => [lato * P[n][0], P[n][1], P[n][2]]);
  const u = b.map((x, i) => x - a[i]);
  const w = c.map((x, i) => x - a[i]);
  let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  if (n[2] < 0) n = n.map((x) => -x);
  const l = Math.hypot(...n) || 1;
  return Math.max(0, n.reduce((s, x, i) => s + (x / l) * LUCE[i], 0));
}

const FACCE = Object.fromEntries(
  AREE.map((id) => [
    id,
    LATI.flatMap((lato) =>
      T[id].map((t) => ({ chiave: `${t}${lato}`, punti: punti(t, lato), luce: Math.round(20 + ombra(t, lato) * 70) })),
    ),
  ]),
) as Record<AreaId, { chiave: string; punti: string; luce: number }[]>;

/** Busto a poligoni: ogni zona prende il colore del suo effetto. */
export function Volto({
  valori,
  attiva,
  onScegli,
  className = "",
}: {
  valori: Record<AreaId, number>;
  attiva?: AreaId;
  onScegli?: (a: AreaId) => void;
  className?: string;
}) {
  // La zona scelta si disegna per ultima, così il suo contorno resta sopra alle altre.
  const ordine = [...AREE].sort((a, b) => Number(a === attiva) - Number(b === attiva));
  return (
    <svg viewBox="6 8 308 386" className={className} role="img" aria-label="Mappa del volto con gli effetti del pasto">
      <defs>
        <linearGradient id="sfuma" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.82" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="bordo">
          <rect width="320" height="396" fill="url(#sfuma)" />
        </mask>
      </defs>
      <g mask="url(#bordo)" strokeLinejoin="round">
        {ordine.map((id) => (
          <g
            key={id}
            onClick={onScegli && (() => onScegli(id))}
            className={onScegli ? "cursor-pointer" : undefined}
            style={{ color: colore(valori[id]), transition: "color .8s" }}
          >
            <title>{AREAS[id].nome}</title>
            {FACCE[id].map((f) => (
              <polygon
                key={f.chiave}
                points={f.punti}
                fill={`color-mix(in oklab, currentColor ${f.luce}%, #07090a)`}
                stroke="#fff"
                strokeOpacity={attiva === id ? 0.75 : 0.13}
                strokeWidth={attiva === id ? 1.1 : 0.6}
                style={{ transition: "stroke-opacity .4s" }}
              />
            ))}
          </g>
        ))}
        <g pointerEvents="none">
          {LATI.map((lato) => (
            <g key={lato}>
              <polygon points={punti("lab1 bocca lab2", lato)} fill="#0b0d0f" fillOpacity="0.55" stroke="#fff" strokeOpacity="0.22" strokeWidth="0.6" />
              <polygon points={punti("o0 o1 o2 o3", lato)} fill="#050607" />
              <polyline points={punti("o0 o1 o2", lato)} fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.4" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
