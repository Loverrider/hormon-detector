/**
 * Il volto della scansione, con Three.js.
 *
 * La testa arriva da `volto.bin` (vedi scripts/volto.mjs): qui si leviga, si illumina e si colora per zone.
 * Si ridisegna solo quando cambia un valore o si muove il puntatore: a riposo costa zero.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NoBlending,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  WebGLRenderer,
} from "three";
import type { AreaId } from "./engine";
import { leggiTesta, normali, suddividi, type Testa } from "./volto-rete";

export const ZONE = ["viso", "sguardo", "pelle", "mascella", "capelli"] as const satisfies readonly AreaId[];
/** Da -100 a +100 per zona, come nel motore. */
export type Valori = Partial<Record<AreaId, number>>;

/** Centri delle zone: x (specchiata), y, raggio orizzontale, raggio verticale, peso. */
const CENTRI: Record<(typeof ZONE)[number], [number, number, number, number, number][]> = {
  viso: [[0.4, -0.38, 0.17, 0.24, 1]],
  sguardo: [[0.26, -0.115, 0.16, 0.065, 1]],
  pelle: [[0, 0.5, 0.36, 0.17, 1], [0, -0.22, 0.07, 0.17, 0.5], [0, -0.86, 0.12, 0.08, 0.5]],
  mascella: [[0.55, -0.62, 0.1, 0.16, 1], [0.42, -0.8, 0.13, 0.1, 1], [0.22, -0.95, 0.15, 0.07, 1]],
  capelli: [[0, 1.0, 0.8, 0.2, 1]],
};

type Dati = { corpo: BufferGeometry; occhio: Testa["occhio"] };
let dati: Promise<Dati> | null = null;

/** Lascia respirare la pagina fra un pezzo di lavoro e l'altro. */
const pausa = () => new Promise<void>((ok) => setTimeout(ok));

async function prepara(): Promise<Dati> {
  const r = await fetch("/volto.bin");
  if (!r.ok) throw new Error("volto.bin: " + r.status);
  const testa = leggiTesta(await r.arrayBuffer());
  const { triangoli, quanti, applica } = suddividi(testa.t, testa.p.length / 3);
  const p = applica(testa.p);
  const n = normali(p, triangoli);
  await pausa();

  // Per ogni punto: le prime quattro zone, poi capelli e luce.
  const zone = new Float32Array(quanti * 4);
  const altro = new Float32Array(quanti * 2);
  for (let i = 0; i < quanti; i++) {
    const [x, y, z] = [Math.abs(p[i * 3]), p[i * 3 + 1], p[i * 3 + 2]];
    ZONE.forEach((id, k) => {
      let w = 0;
      for (const [cx, cy, rx, ry, f] of CENTRI[id]) w = Math.max(w, f * Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)));
      // Dietro la testa le zone del viso non arrivano.
      if (k < 4) zone[i * 4 + k] = w * Math.min(1, Math.max(0, (z + 0.1) * 5));
      else altro[i * 2] = w;
    });
    altro[i * 2 + 1] = testa.luce[i] / 255;
  }

  const corpo = new BufferGeometry();
  corpo.setIndex(new BufferAttribute(triangoli, 1));
  corpo.setAttribute("position", new BufferAttribute(p, 3));
  corpo.setAttribute("normal", new BufferAttribute(n, 3));
  corpo.setAttribute("zone", new BufferAttribute(zone, 4));
  corpo.setAttribute("altro", new BufferAttribute(altro, 2));
  corpo.morphTargetsRelative = true;
  const [posizioni, versi]: BufferAttribute[][] = [[], []];
  for (const forma of testa.forme) {
    await pausa();
    const d = applica(forma);
    const m = normali(p.map((x, i) => x + d[i]), triangoli);
    posizioni.push(new BufferAttribute(d, 3));
    versi.push(new BufferAttribute(m.map((x, i) => x - n[i]), 3));
  }
  corpo.morphAttributes = { position: posizioni, normal: versi };
  return { corpo, occhio: testa.occhio };
}

const TINTA = `
vec3 tinta(float x) {
  vec3 m = vec3(.93, .94, .95);
  return x < 0. ? mix(m, mix(vec3(1., .55, .3), vec3(1., .28, .24), smoothstep(.2, .75, -x)), smoothstep(.06, .24, -x))
                : mix(m, mix(vec3(.45, .87, .75), vec3(.13, .84, .63), smoothstep(.2, .75, x)), smoothstep(.06, .24, x));
}`;

type Uniformi = Record<"v" | "v5" | "entra" | "riga", { value: number | number[] }>;

/** Pelle scura e lucida di serie, più tre cose nostre: colore per zona, occlusione e linee di livello. */
function pelle(u: Uniformi) {
  const m = new MeshPhysicalMaterial({ color: 0x2b2d32, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.38, blending: NoBlending });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 zone; attribute vec2 altro; varying vec4 Z; varying vec2 A; varying vec3 P;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nZ = zone; A = altro; P = transformed;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec4 Z; varying vec2 A; varying vec3 P;
uniform vec4 v; uniform float v5; uniform float entra; uniform float riga;
${TINTA}`,
      )
      .replace(
        "#include <color_fragment>",
        `vec4 forza = Z * smoothstep(vec4(.08), vec4(.55), abs(v));
// Le occhiaie sono piccole: dove ci sono, la guancia si fa da parte.
forza.xzw *= 1. - min(1., 1.5 * forza.y);
float forza5 = A.x * smoothstep(.08, .55, abs(v5));
float tot = dot(forza, vec4(1.)) + forza5;
vec3 colore = (tinta(v.x) * forza.x + tinta(v.y) * forza.y + tinta(v.z) * forza.z + tinta(v.w) * forza.w + tinta(v5) * forza5) / max(tot, 1e-3);
float peso = min(1., tot);
float ombra = A.y * A.y;
diffuseColor.rgb = mix(diffuseColor.rgb, colore * colore * .5, peso * mix(.62, .95, Z.y)) * mix(.12, 1., ombra);
// Sopracciglia: un arco sfumato, solo ombra.
float sx = abs(P.x);
float arco = .135 + .32 * (sx - .1) - .62 * (sx - .1) * (sx - .1) - .9 * max(0., sx - .33) * max(0., sx - .33);
float mezzo = mix(.034, .012, smoothstep(.12, .46, sx));
float ciglio = (1. - smoothstep(mezzo * .45, mezzo, abs(P.y - arco))) * smoothstep(.085, .14, sx) * (1. - smoothstep(.4, .47, sx)) * step(.3, P.z);
diffuseColor.rgb *= 1. - .78 * ciglio;
// Occhiaie vere: sotto l'occhio si scava un'ombra.
diffuseColor.rgb *= 1. - .35 * Z.y * smoothstep(.08, .7, -v.y);`,
      )
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(.8, roughness, ombra);")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse *= ombra; reflectedLight.directSpecular *= ombra;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect *= ombra;\n#endif")
      .replace(
        "#include <dithering_fragment>",
        `// Linee di livello, sempre della stessa finezza sullo schermo; dove si affollano spariscono.
float c = P.z * 21. + .3;
float fitto = max(fwidth(c), 1e-4);
float linea = 1. - smoothstep(riga * .5 - .5, riga * .5 + .6, abs(fract(c) - .5) / fitto);
float chiaro = dot(gl_FragColor.rgb, vec3(.3, .6, .1));
linea *= (1. - smoothstep(.1, .27, fitto / riga * 1.5)) * (.1 + .75 * chiaro) * mix(.3, 1., A.y);
linea *= (1. - .85 * Z.y) * smoothstep(-1.2, -.85, P.y);
gl_FragColor.rgb += mix(vec3(.93, .94, .95), colore * 1.1, peso) * linea;
// Entra dal naso verso i lati; il collo torna nero.
float visto = smoothstep(-.02, .35, entra * 2.2 - length(P - vec3(0., -.05, .95)));
float a = visto * smoothstep(-1.5, -1.12, P.y - .3 * max(0., abs(P.x) - .45));
gl_FragColor = vec4(gl_FragColor.rgb * a, a);`,
      );
  };
  return m;
}

/** Bulbo scuro con iride e pupilla appena leggibili: lo sguardo c'è, senza diventare una persona. */
function iride(u: Uniformi) {
  const m = new MeshStandardMaterial({ color: 0x8b8e94, roughness: 0.16, blending: NoBlending });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 P;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nP = normalize(position);");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 P; uniform float entra;")
      .replace(
        "#include <color_fragment>",
        `float r = length(P.xy) + step(P.z, 0.);
float raggi = .75 + .25 * sin(atan(P.y, P.x) * 34.) * sin(atan(P.y, P.x) * 13. + 1.);
vec3 iri = mix(vec3(.16, .17, .19), vec3(.03), smoothstep(.36, .46, r)) * raggi;
iri = mix(vec3(.002), iri, smoothstep(.17, .2, r));
diffuseColor.rgb = mix(iri, diffuseColor.rgb, smoothstep(.45, .49, r)) * mix(1., .25, smoothstep(.05, .85, P.y)) * mix(1., .45, smoothstep(.45, .95, abs(P.x)));`,
      )
      .replace("#include <dithering_fragment>", "float a = smoothstep(.5, .8, entra); gl_FragColor = vec4(gl_FragColor.rgb * a, a);");
  };
  return m;
}

export type Volto = { aggiorna: (v: Valori) => void; smonta: () => void };

const DISTANZA = 7.5;
/** Dove guarda la camera: un po' sotto gli occhi, così entra il collo. */
const ALTEZZA = -0.17;
/** Metà di quello che si vede in verticale, all'altezza del centro della testa. */
const META = 1.3;
const CENTESIMI = 50 / META;

/** Restituisce null se il browser non ha WebGL 2: chi chiama mostra l'immagine ferma. */
export async function montaVolto(canvas: HTMLCanvasElement, dove: HTMLElement, iniziali: Valori, perso: () => void): Promise<Volto | null> {
  const contesto = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!contesto) return null;
  const { corpo, occhio } = await (dati ??= prepara().catch((e) => {
    dati = null; // un errore di rete non deve valere per sempre
    throw e;
  }));

  await pausa();
  const renderer = new WebGLRenderer({ canvas, context: contesto, alpha: true });
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // Gira la camera e non la testa: le ombre si rifanno solo quando il volto si deforma.
  renderer.shadowMap.autoUpdate = false;

  const u = { v: { value: [0, 0, 0, 0] }, v5: { value: 0 }, entra: { value: 0 }, riga: { value: 1 } };
  const scena = new Scene();
  // Geometria e materiali appartengono a questa tela: la geometria di base resta pronta per la prossima.
  const geometria = corpo.clone();
  const materiale = pelle(u);
  const testa = new Mesh(geometria, materiale);
  testa.castShadow = testa.receiveShadow = true;
  scena.add(testa);
  const sfera = new SphereGeometry(occhio[3], 40, 28);
  const materialeOcchio = iride(u);
  for (const lato of [-1, 1]) {
    const o = new Mesh(sfera, materialeOcchio);
    o.position.set(occhio[0] * lato, occhio[1], occhio[2]);
    o.receiveShadow = true;
    scena.add(o);
  }

  const luce = (colore: number, forza: number, x: number, y: number, z: number) => {
    const l = new DirectionalLight(new Color(colore), forza);
    l.position.set(x, y, z);
    scena.add(l);
    return l;
  };
  const chiave = luce(0xffffff, 3.4, -2.6, 3.4, 4.2);
  chiave.castShadow = true;
  chiave.shadow.mapSize.set(1024, 1024);
  chiave.shadow.radius = 3;
  chiave.shadow.normalBias = 0.02;
  Object.assign(chiave.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.8, near: 2, far: 9 });
  luce(0xdfe6f5, 1.7, 4, 1.2, -2.2); // stacca il bordo destro dal nero
  luce(0xdfe6f5, 1.1, -4, 0.6, -2.6);
  luce(0xffffff, 0.5, 2.5, -0.5, 4);
  scena.add(new HemisphereLight(0xffffff, 0x20222a, 0.55));

  const camera = new PerspectiveCamera(20, 1, 4, 12);

  // Gli shader si compilano per conto loro: il primo disegno li trova pronti.
  await renderer.compileAsync(scena, camera);

  const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const meta = [0, 0, 0, 0, 0, 0, 0, 1]; // cinque zone, giro x e y, entrata
  const ora = [0, 0, 0, 0, 0, 0, 0, fermo ? 1 : 0];
  const scansione = dove.closest<HTMLElement>("[data-scansione]");
  let fotogramma = 0;
  let prima = 0;
  let nuovo = true;

  const leggi = (v: Valori) => ZONE.forEach((id, i) => (meta[i] = Math.max(-1, Math.min(1, (v[id] ?? 0) / 100))));
  leggi(iniziali);

  const disegna = (t: number) => {
    fotogramma = 0;
    const dt = prima ? Math.min(0.05, (t - prima) / 1000) : 1 / 60;
    let vivo = false;
    let cambia = nuovo;
    for (let i = 0; i < ora.length; i++) {
      const passo = fermo ? 1 : 1 - Math.exp(-dt * (i === 7 ? 3.2 : i > 4 ? 7 : 8));
      if (i < 5 && ora[i] !== meta[i]) cambia = true;
      ora[i] += (meta[i] - ora[i]) * passo;
      if (Math.abs(meta[i] - ora[i]) > 0.002) vivo = true;
      else ora[i] = meta[i];
    }
    const dpr = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(canvas.clientWidth * dpr), Math.round(canvas.clientHeight * dpr)];
    if (w === 0 || h === 0) return;
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = (2 * Math.atan(Math.max(META, 1.05 / camera.aspect) / DISTANZA) * 180) / Math.PI;
    camera.position.set(
      -Math.sin(ora[6]) * Math.cos(ora[5]) * DISTANZA,
      Math.sin(ora[5]) * DISTANZA + ALTEZZA,
      Math.cos(ora[6]) * Math.cos(ora[5]) * DISTANZA,
    );
    camera.lookAt(0, ALTEZZA, 0);
    camera.updateProjectionMatrix();

    if (cambia) {
      const [viso, sguardo, , mascella] = ora;
      testa.morphTargetInfluences = [
        Math.max(0, -viso), Math.max(0, viso) * 0.6 + Math.max(0, mascella) * 0.4, Math.max(0, -sguardo) * 1.4, Math.max(0, -mascella),
      ];
      renderer.shadowMap.needsUpdate = true;
      nuovo = false;
    }
    u.v.value = ora.slice(0, 4);
    u.v5.value = ora[4];
    u.entra.value = ora[7];
    u.riga.value = dpr;
    renderer.render(scena, camera);
    // Le etichette seguono il volto: di quanto si sposta, in centesimi d'altezza, un punto che sporge di 1.
    scansione?.style.setProperty("--giro-x", (Math.sin(ora[6]) * CENTESIMI).toFixed(2));
    scansione?.style.setProperty("--giro-y", (Math.sin(ora[5]) * CENTESIMI).toFixed(2));
    prima = vivo ? t : 0;
    if (vivo) chiedi();
  };
  const chiedi = () => {
    fotogramma ||= requestAnimationFrame(disegna);
  };

  const muovi = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    meta[6] = Math.max(-0.36, Math.min(0.36, ((e.clientX - r.left - r.width / 2) / innerWidth) * 0.8));
    meta[5] = Math.max(-0.2, Math.min(0.2, ((e.clientY - r.top - r.height / 2) / innerHeight) * -0.4));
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
      geometria.dispose();
      materiale.dispose();
      sfera.dispose();
      materialeOcchio.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
