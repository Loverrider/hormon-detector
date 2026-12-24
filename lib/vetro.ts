/**
 * Vetro della barra. Su Chromium il bordo rifrange la pagina: una mappa di spostamento, disegnata
 * una volta per larghezza, passa a un solo filtro SVG. Altrove, e sui dispositivi lenti, resta
 * il vetro smerigliato del CSS. Mentre si scorre non gira nessun codice: lavora solo il compositore.
 */
const BORDO = 22; // px di vetro curvo
export const FORZA = 46; // spostamento massimo, in px
const SCELTA = "vetro";

type ConMarche = Navigator & { userAgentData?: { brands: { brand: string }[] } };

/** Rosso e verde dicono di quanto spostare ogni punto: verso il centro, sempre di più vicino al bordo. */
function mappa(w: number, h: number): string {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  const img = x.createImageData(w, h);
  const r = h / 2;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const [px, py] = [i + 0.5, j + 0.5];
      const dx = px - Math.min(w - r, Math.max(r, px));
      const dy = py - r;
      const lontano = Math.hypot(dx, dy) || 1;
      const t = Math.min(1, Math.max(0, 1 - (r - lontano) / BORDO));
      const m = 1 - Math.sqrt(1 - t * t); // profilo di una lente convessa
      const k = (j * w + i) * 4;
      img.data[k] = 128 - (dx / lontano) * m * 127;
      img.data[k + 1] = 128 - (dy / lontano) * m * 127;
      img.data[k + 2] = 128;
      img.data[k + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

export function accendiVetro(vetro: HTMLElement, filtro: SVGFilterElement): () => void {
  const radice = document.documentElement;
  const [immagine, sposta] = filtro.children;
  const salvata = (() => {
    try {
      return localStorage.getItem(SCELTA);
    } catch {
      return null;
    }
  })();
  if (salvata === "leggero") {
    radice.dataset.vetro = "leggero";
    return () => {};
  }

  const chromium = (navigator as ConMarche).userAgentData?.brands.some((b) => b.brand === "Chromium");
  let larga = 0;
  const misura = new ResizeObserver(() => {
    const [w, h] = [vetro.offsetWidth, vetro.offsetHeight];
    if (!w || w === larga) return;
    larga = w;
    for (const e of [filtro, immagine]) {
      e.setAttribute("width", String(w));
      e.setAttribute("height", String(h));
    }
    immagine.setAttribute("href", mappa(w, h));
    sposta.setAttribute("scale", String(FORZA));
    radice.dataset.vetro = "lente";
  });
  if (chromium) misura.observe(vetro);

  // Una prova sola, al primo scorrimento: se il dispositivo non tiene il passo, vetro leggero per sempre.
  let fotogramma = 0;
  const prova = () => {
    const tempi: number[] = [];
    const conta = (t: number) => {
      tempi.push(t);
      if (tempi.length < 46) {
        fotogramma = requestAnimationFrame(conta);
        return;
      }
      const passi = tempi.slice(6).map((x, i) => x - tempi[i + 5]).sort((a, b) => a - b);
      const lento = passi[Math.floor(passi.length / 2)] > 21;
      if (lento) {
        misura.disconnect();
        radice.dataset.vetro = "leggero";
      }
      try {
        localStorage.setItem(SCELTA, lento ? "leggero" : "pieno");
      } catch {}
    };
    fotogramma = requestAnimationFrame(conta);
  };
  if (!salvata) addEventListener("scroll", prova, { once: true, passive: true });

  return () => {
    misura.disconnect();
    removeEventListener("scroll", prova);
    cancelAnimationFrame(fotogramma);
    delete radice.dataset.vetro;
  };
}
