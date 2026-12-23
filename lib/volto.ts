/**
 * Il volto della scansione, in WebGL senza librerie.
 *
 * La rete di base ha 468 punti: qui si leviga (suddivisione di Loop) e si colora per zone.
 * Si ridisegna solo quando cambia un valore o si muove il puntatore: a riposo costa zero.
 */
import type { AreaId } from "./engine";
import { PUNTI, TRIANGOLI } from "./volto-dati";

export const ZONE = ["viso", "sguardo", "pelle", "mascella", "capelli"] as const satisfies readonly AreaId[];
/** Da -100 a +100 per zona, come nel motore. */
export type Valori = Partial<Record<AreaId, number>>;

const daBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;

type Rete = { p: Float32Array; t: Uint16Array };

/**
 * Un passo di Loop: ogni triangolo diventa quattro e la superficie si liscia di quanto dice `liscio`.
 * Solo array tipizzati: con Map e Set lo stesso conto bloccava la pagina per un quarto di secondo.
 */
function suddividi({ p, t }: Rete, liscio: number): Rete {
  const n = p.length / 3;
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
    const [x, y, opposto] = [t[i], t[g + ((i + 1) % 3)], t[g + ((i + 2) % 3)]];
    const [a, b] = x < y ? [x, y] : [y, x];
    let e = testa[a];
    while (e >= 0 && sb[e] !== b) e = dopo[e];
    if (e >= 0) o2[e] = opposto;
    else {
      e = quanti++;
      sa[e] = a;
      sb[e] = b;
      o1[e] = opposto;
      dopo[e] = testa[a];
      testa[a] = e;
    }
    suo[i] = e;
  }

  const out = new Float32Array((n + quanti) * 3);
  // Somma dei vicini di ogni vertice: tutti, e a parte quelli lungo il bordo aperto.
  const giro = new Float32Array(n * 3);
  const bordo = new Float32Array(n * 3);
  const nGiro = new Uint8Array(n);
  const nBordo = new Uint8Array(n);
  for (let e = 0; e < quanti; e++) {
    const [a, b, c, d] = [sa[e], sb[e], o1[e], o2[e]];
    nGiro[a]++;
    nGiro[b]++;
    if (d < 0) {
      nBordo[a]++;
      nBordo[b]++;
    }
    for (let k = 0; k < 3; k++) {
      const [pa, pb] = [p[a * 3 + k], p[b * 3 + k]];
      giro[a * 3 + k] += pb;
      giro[b * 3 + k] += pa;
      if (d < 0) {
        bordo[a * 3 + k] += pb;
        bordo[b * 3 + k] += pa;
        out[(n + e) * 3 + k] = (pa + pb) * 0.5;
      } else out[(n + e) * 3 + k] = (pa + pb) * 0.375 + (p[c * 3 + k] + p[d * 3 + k]) * 0.125;
    }
  }
  for (let v = 0; v < n; v++) {
    const aperto = nBordo[v] === 2;
    const m = aperto ? 2 : nGiro[v];
    const beta = aperto ? 0.125 : m === 3 ? 0.1875 : 0.375 / m;
    for (let k = v * 3; k < v * 3 + 3; k++) out[k] = p[k] + ((aperto ? bordo[k] : giro[k]) - m * p[k]) * beta * liscio;
  }

  const nt = new Uint16Array(t.length * 4);
  for (let i = 0, j = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
    const [ab, bc, ca] = [n + suo[i], n + suo[i + 1], n + suo[i + 2]];
    for (const v of [a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca]) nt[j++] = v;
  }
  return { p: out, t: nt };
}

function normali({ p, t }: Rete): Float32Array {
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

/** Centri delle zone: x (specchiata), y, raggio orizzontale, raggio verticale, peso. */
const CENTRI: Record<(typeof ZONE)[number], [number, number, number, number, number][]> = {
  viso: [[0.55, -0.2, 0.24, 0.26, 1], [0.62, -0.44, 0.2, 0.2, 0.8]],
  sguardo: [[0.37, 0.215, 0.2, 0.07, 1], [0.37, 0.4, 0.2, 0.07, 0.45]],
  pelle: [[0, 0.72, 0.42, 0.2, 1], [0, 0.08, 0.09, 0.26, 0.55], [0, -0.7, 0.16, 0.1, 0.6]],
  mascella: [[0.68, -0.66, 0.14, 0.2, 1], [0.48, -0.84, 0.17, 0.12, 1], [0.24, -0.95, 0.2, 0.09, 1]],
  capelli: [[0, 1.02, 0.6, 0.1, 1], [0.55, 0.9, 0.22, 0.12, 1]],
};

const VERTICE = `#version 300 es
in vec3 p; in vec3 n; in vec4 z; in float z5;
uniform vec4 v; uniform float v5; uniform vec2 giro; uniform vec2 scala; uniform float entra;
out vec3 N; out vec4 Z; out float Z5; out float quota; out float fuori;
void main() {
  // Gonfio: guance e palpebre escono, la mascella perde lo stacco.
  float g = z.x * (-v.x) * (v.x < 0. ? .05 : .022) + z.y * max(0., -v.y) * .022 + z.w * v.w * .016;
  vec3 q = p + n * g;
  float cx = cos(giro.y), sx = sin(giro.y), cy = cos(giro.x), sy = sin(giro.x);
  mat3 r = mat3(cx, 0., -sx, 0., 1., 0., sx, 0., cx) * mat3(1., 0., 0., 0., cy, sy, 0., -sy, cy);
  vec3 w = r * q;
  N = r * n; Z = z; Z5 = z5; quota = q.z;
  fuori = length(vec2(q.x / .9, (q.y - .02) / 1.03));
  gl_Position = vec4(w.xy * scala, -w.z * .2, 1. - w.z * .16);
}`;

const FRAMMENTO = `#version 300 es
precision highp float;
in vec3 N; in vec4 Z; in float Z5; in float quota; in float fuori;
uniform vec4 v; uniform float v5; uniform float entra; uniform float riga;
out vec4 o;
vec3 tinta(float x) {
  vec3 m = vec3(.93, .94, .95);
  return x < 0. ? mix(m, mix(vec3(1., .55, .3), vec3(1., .28, .24), smoothstep(.2, .75, -x)), smoothstep(.06, .24, -x))
                : mix(m, mix(vec3(.45, .87, .75), vec3(.13, .84, .63), smoothstep(.2, .75, x)), smoothstep(.06, .24, x));
}
void main() {
  vec3 n = normalize(N);
  float luce = max(0., dot(n, normalize(vec3(-.45, .55, .7))));
  float taglio = pow(1. - max(0., n.z), 2.2);
  vec3 base = vec3(.016, .017, .02) + vec3(.21, .215, .225) * pow(luce, 1.8) + vec3(.05) * taglio;

  // Linee di livello, sempre della stessa finezza sullo schermo.
  float c = quota * 27.;
  float d = abs(fract(c) - .5) / max(fwidth(c), 1e-4);
  float linea = 1. - smoothstep(riga * .5 - .5, riga * .5 + .6, d);
  linea *= .26 + .62 * luce;

  vec4 forza = Z * smoothstep(vec4(.08), vec4(.55), abs(v));
  float forza5 = Z5 * smoothstep(.08, .55, abs(v5));
  float tot = forza.x + forza.y + forza.z + forza.w + forza5;
  vec3 colore = (tinta(v.x) * forza.x + tinta(v.y) * forza.y + tinta(v.z) * forza.z + tinta(v.w) * forza.w + tinta(v5) * forza5) / max(tot, 1e-3);
  float peso = min(1., tot);

  vec3 rgb = mix(base, base + colore * (.10 + .30 * luce), peso);
  rgb += mix(vec3(.93, .94, .95), colore * 1.15, peso) * linea;

  // Entra dal naso verso i lati, e ai bordi torna nero.
  float visto = smoothstep(fuori - .02, fuori + .35, entra * 1.5);
  float a = (1. - smoothstep(.72, 1., fuori)) * visto;
  o = vec4(rgb * a, a);
}`;

type Dati = { p: Float32Array; t: Uint16Array; n: Float32Array; z: Float32Array; z5: Float32Array };
let dati: Dati | null = null;

function prepara(): Dati {
  if (dati) return dati;
  const interi = new Int16Array(daBase64(PUNTI));
  let rete: Rete = { p: Float32Array.from(interi, (x) => x / 32000), t: new Uint16Array(daBase64(TRIANGOLI)) };
  for (const liscio of [0.1, 0.7, 1]) rete = suddividi(rete, liscio); // il primo passo tiene occhi e labbra
  const quanti = rete.p.length / 3;
  const z = new Float32Array(quanti * 4);
  const z5 = new Float32Array(quanti);
  for (let i = 0; i < quanti; i++) {
    const [x, y] = [Math.abs(rete.p[i * 3]), rete.p[i * 3 + 1]];
    ZONE.forEach((id, k) => {
      let w = 0;
      for (const [cx, cy, rx, ry, f] of CENTRI[id]) {
        w = Math.max(w, f * Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)));
      }
      if (k < 4) z[i * 4 + k] = w;
      else z5[i] = w;
    });
  }
  dati = { ...rete, n: normali(rete), z, z5 };
  return dati;
}

export type Volto = { aggiorna: (v: Valori) => void; smonta: () => void };

/** Restituisce null se il browser non ha WebGL 2: chi chiama mostra l'immagine ferma. */
export function montaVolto(canvas: HTMLCanvasElement, iniziali: Valori, perso: () => void): Volto | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return null;

  const programma = gl.createProgram();
  for (const [tipo, sorgente] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAMMENTO]] as const) {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, sorgente);
    gl.compileShader(s);
    gl.attachShader(programma, s);
  }
  gl.linkProgram(programma);
  // Il driver compila per conto suo mentre qui si prepara la superficie: si chiede l'esito solo dopo.
  const d = prepara();
  if (!gl.getProgramParameter(programma, gl.LINK_STATUS)) return null;
  gl.useProgram(programma);

  const attributo = (nome: string, valori: Float32Array, misura: number) => {
    const dove = gl.getAttribLocation(programma, nome);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, valori, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(dove);
    gl.vertexAttribPointer(dove, misura, gl.FLOAT, false, 0, 0);
  };
  attributo("p", d.p, 3);
  attributo("n", d.n, 3);
  attributo("z", d.z, 4);
  attributo("z5", d.z5, 1);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.t, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  const u = Object.fromEntries(
    ["v", "v5", "giro", "scala", "entra", "riga"].map((n) => [n, gl.getUniformLocation(programma, n)]),
  );

  const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const meta = [0, 0, 0, 0, 0, 0, 0, 1]; // cinque zone, giro x e y, entrata
  const ora = [0, 0, 0, 0, 0, 0, 0, fermo ? 1 : 0];
  let fotogramma = 0;
  let prima = 0;

  const leggi = (v: Valori) => ZONE.forEach((id, i) => (meta[i] = Math.max(-1, Math.min(1, (v[id] ?? 0) / 100))));
  leggi(iniziali);

  const disegna = (t: number) => {
    fotogramma = 0;
    const dt = prima ? Math.min(0.05, (t - prima) / 1000) : 1 / 60;
    let vivo = false;
    for (let i = 0; i < ora.length; i++) {
      const passo = fermo ? 1 : 1 - Math.exp(-dt * (i === 7 ? 3.2 : i > 4 ? 7 : 8));
      ora[i] += (meta[i] - ora[i]) * passo;
      if (Math.abs(meta[i] - ora[i]) > 0.002) vivo = true;
      else ora[i] = meta[i];
    }
    const dpr = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(canvas.clientWidth * dpr), Math.round(canvas.clientHeight * dpr)];
    if (w === 0 || h === 0) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const lato = Math.min(w / 0.88, h) * 0.86;
    gl.uniform4f(u.v, ora[0], ora[1], ora[2], ora[3]);
    gl.uniform1f(u.v5, ora[4]);
    gl.uniform2f(u.giro, ora[5], ora[6]);
    gl.uniform2f(u.scala, lato / w, lato / h);
    gl.uniform1f(u.entra, ora[7]);
    gl.uniform1f(u.riga, dpr);
    gl.drawElements(gl.TRIANGLES, d.t.length, gl.UNSIGNED_SHORT, 0);
    prima = vivo ? t : 0;
    if (vivo) chiedi();
  };
  const chiedi = () => {
    fotogramma ||= requestAnimationFrame(disegna);
  };

  const muovi = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    meta[6] = Math.max(-0.42, Math.min(0.42, ((e.clientX - r.left - r.width / 2) / innerWidth) * 0.8));
    meta[5] = Math.max(-0.2, Math.min(0.2, ((e.clientY - r.top - r.height / 2) / innerHeight) * 0.4));
    chiedi();
  };
  const caduto = (e: Event) => {
    e.preventDefault();
    perso();
  };
  const misura = new ResizeObserver(chiedi);
  misura.observe(canvas);
  canvas.addEventListener("webglcontextlost", caduto);
  if (!fermo) addEventListener("pointermove", muovi, { passive: true });

  return {
    aggiorna(v) {
      leggi(v);
      chiedi();
    },
    smonta() {
      cancelAnimationFrame(fotogramma);
      misura.disconnect();
      canvas.removeEventListener("webglcontextlost", caduto);
      removeEventListener("pointermove", muovi);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
