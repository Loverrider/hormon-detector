/**
 * Liquid Glass: vetro che piega la luce come una lente, non una semplice sfocatura.
 *
 * Il bordo è una smussatura convessa. Per ogni pixel si calcola la pendenza della superficie
 * e, con la legge di Snell, di quanto si sposta il raggio che la attraversa. Lo spostamento
 * finisce in una mappa di colori (rosso = x, verde = y) letta da un filtro SVG.
 *
 * Chromium applica il filtro direttamente a ciò che sta dietro. Safari e Firefox no: lì sotto
 * al vetro scorre una copia della pagina, allineata all'originale, e il filtro si applica a quella.
 */

const RIFRAZIONE = 1.5; // indice del vetro
const SMUSSO = 24; // larghezza del bordo curvo, in px
const SPESSORE = 42;
const BASE = 8; // vetro sotto alla smussatura
const SFOCATURA = 2.8;
const DISPERSIONE = 0.07; // il blu si piega più del rosso
const NS = "http://www.w3.org/2000/svg";

/** Spostamento laterale del raggio a distanza t (0 = bordo, 1 = fine smussatura). */
function snell(t: number): number {
  const u = Math.max(0.004, Math.min(1, t));
  const q = 1 - (1 - u) ** 4;
  const pendenza = ((SPESSORE / SMUSSO) * (1 - u) ** 3) / q ** 0.75;
  const incidenza = Math.atan(pendenza);
  const rifratto = Math.asin(Math.sin(incidenza) / RIFRAZIONE);
  return (SPESSORE * q ** 0.25 + BASE) * Math.tan(incidenza - rifratto);
}

const CURVA = Array.from({ length: 256 }, (_, i) => snell(i / 255));
const MASSIMO = Math.max(...CURVA);

function mappa(w: number, h: number, r: number): string | null {
  const dpr = 2;
  const c = document.createElement("canvas");
  c.width = w * dpr;
  c.height = h * dpr;
  const x = c.getContext("2d");
  if (!x) return null;
  const img = x.createImageData(c.width, c.height);
  for (let j = 0; j < c.height; j++) {
    for (let i = 0; i < c.width; i++) {
      // Distanza dal bordo di un rettangolo arrotondato, e direzione del bordo più vicino.
      const px = (i + 0.5) / dpr - w / 2;
      const py = (j + 0.5) / dpr - h / 2;
      const qx = Math.abs(px) - (w / 2 - r);
      const qy = Math.abs(py) - (h / 2 - r);
      const mx = Math.max(qx, 0);
      const my = Math.max(qy, 0);
      const lung = Math.hypot(mx, my);
      const dentro = r - lung - Math.min(Math.max(qx, qy), 0);
      const nx = lung > 0 ? (mx / lung) * Math.sign(px) : qx > qy ? Math.sign(px) : 0;
      const ny = lung > 0 ? (my / lung) * Math.sign(py) : qx > qy ? 0 : Math.sign(py);
      const t = dentro / Math.min(SMUSSO, h / 2);
      const s = t >= 1 || dentro < 0 ? 0 : CURVA[Math.round(t * 255)] / MASSIMO;
      const k = (j * c.width + i) * 4;
      // Superficie convessa: il raggio viene da più dentro.
      img.data[k] = Math.round(127.5 - nx * s * 127.5);
      img.data[k + 1] = Math.round(127.5 - ny * s * 127.5);
      img.data[k + 2] = 128;
      img.data[k + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

const CANALI = [
  ["r", "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", 1 - DISPERSIONE],
  ["g", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", 1],
  ["b", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0", 1 + DISPERSIONE],
] as const;

function creaFiltro(id: string, mappa: string): SVGFilterElement {
  const nodo = (nome: string, attr: Record<string, string | number>) => {
    const n = document.createElementNS(NS, nome);
    for (const [k, v] of Object.entries(attr)) n.setAttribute(k, String(v));
    return n;
  };
  // Tutto in proporzione al riquadro: la mappa segue la barra mentre cambia misura,
  // e non dipende da dove WebKit mette l'origine delle coordinate.
  const f = nodo("filter", { id, x: 0, y: 0, width: 1, height: 1, "color-interpolation-filters": "sRGB" });
  f.append(
    nodo("feGaussianBlur", { in: "SourceGraphic", stdDeviation: SFOCATURA, result: "sfocato" }),
    nodo("feImage", { href: mappa, preserveAspectRatio: "none", result: "mappa" }),
  );
  for (const [nome, matrice, k] of CANALI) {
    f.append(
      nodo("feDisplacementMap", {
        in: "sfocato", in2: "mappa", scale: 2 * MASSIMO * k, xChannelSelector: "R", yChannelSelector: "G", result: `s${nome}`,
      }),
      nodo("feColorMatrix", { in: `s${nome}`, type: "matrix", values: matrice, result: nome }),
    );
  }
  f.append(
    nodo("feBlend", { in: "r", in2: "g", mode: "screen", result: "rg" }),
    nodo("feBlend", { in: "rg", in2: "b", mode: "screen" }),
  );
  return f as SVGFilterElement;
}

const chromium = () =>
  !!(navigator as { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands.some(
    (b) => b.brand === "Chromium",
  );

/** Copia inerte della pagina che scorre sotto al vetro insieme all'originale. */
function copiaPagina(lente: HTMLElement, pagina: HTMLElement) {
  const guscio = document.createElement("div");
  guscio.className = "vetro-copia";
  guscio.inert = true;
  guscio.setAttribute("aria-hidden", "true");
  lente.append(guscio);
  let copia: HTMLElement | null = null;
  let attesa = 0;

  const allinea = () => {
    if (!copia) return;
    const a = pagina.getBoundingClientRect();
    const b = lente.getBoundingClientRect();
    copia.style.width = `${a.width}px`;
    // Non con transform: WebKit restituirebbe un filtro vuoto.
    copia.style.left = `${a.left - b.left}px`;
    copia.style.top = `${a.top - b.top}px`;
  };
  const rifai = () => {
    copia = pagina.cloneNode(true) as HTMLElement;
    copia.removeAttribute("id");
    for (const n of copia.querySelectorAll("[id], [name], [for]")) {
      for (const k of ["id", "name", "for"]) n.removeAttribute(k);
    }
    guscio.replaceChildren(copia);
    allinea();
  };
  rifai();

  const cambi = new MutationObserver(() => {
    clearTimeout(attesa);
    attesa = window.setTimeout(rifai, 120);
  });
  cambi.observe(pagina, { subtree: true, childList: true, characterData: true, attributes: true });
  const misura = new ResizeObserver(allinea);
  misura.observe(pagina);
  addEventListener("scroll", allinea, { passive: true });
  return {
    guscio,
    allinea,
    smonta() {
      clearTimeout(attesa);
      cambi.disconnect();
      misura.disconnect();
      removeEventListener("scroll", allinea);
      guscio.remove();
    },
  };
}

/** Accende la lente su un elemento e la tiene aggiornata quando cambia misura. */
export function accendiVetro(lente: HTMLElement, pagina: HTMLElement): () => void {
  if (matchMedia("(prefers-reduced-transparency: reduce)").matches) return () => {};

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;width:0;height:0";
  document.body.append(svg);

  const copia = chromium() ? null : copiaPagina(lente, pagina);
  let attivo: SVGFilterElement | null = null;
  let numero = 0;
  let attesa = 0;
  let vivo = true;

  const disegna = async () => {
    const w = lente.offsetWidth;
    const h = lente.offsetHeight;
    const nuova = w && h ? mappa(w, h, h / 2) : null;
    if (!nuova) return;
    // Un nome nuovo ogni volta: WebKit tiene in memoria il risultato di un filtro già usato.
    const mio = ++numero;
    const f = creaFiltro(`vetro-${mio}`, nuova);
    svg.append(f);
    // La mappa deve essere già decodificata quando entra in scena, altrimenti il vetro lampeggia.
    const img = new Image();
    img.src = nuova;
    await img.decode().catch(() => {});
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (!vivo || mio !== numero) return f.remove();
    if (copia) copia.guscio.style.filter = `url(#${f.id})`;
    else lente.style.backdropFilter = `url(#${f.id})`;
    attivo?.remove();
    attivo = f;
  };

  const oss = new ResizeObserver(() => {
    copia?.allinea();
    // Mentre la barra si anima la mappa si allunga da sola; quella esatta arriva a misura ferma.
    clearTimeout(attesa);
    attesa = window.setTimeout(disegna, attivo ? 140 : 0);
  });
  oss.observe(lente);

  return () => {
    vivo = false;
    clearTimeout(attesa);
    oss.disconnect();
    copia?.smonta();
    svg.remove();
    lente.style.backdropFilter = "";
  };
}
