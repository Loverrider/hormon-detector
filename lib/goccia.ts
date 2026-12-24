import { avanza, deforma, elastico, ferma, type Molla } from "./molla";
import { FORZA } from "./vetro";

export type Goccia = { porta: (i: number) => void; smonta: () => void };
type Opzioni = {
  barra: HTMLElement;
  lente: HTMLElement;
  voci: HTMLAnchorElement[];
  posto: number;
  vai: (i: number) => void;
  prepara: (i: number) => void;
};

const PRESA = 1.06; // quanto cresce la lente quando il dito la aggancia
const RIFRAZIONE = 1.18;
const AGGANCIO = 90; // ms perché la lente raggiunga il dito dopo il tocco

/**
 * La lente della barra. Le posizioni sono in voci (0 = prima, 4 = quinta) e la lente è larga una voce,
 * quindi translateX in percentuale basta: niente misure mentre il dito si muove, solo transform.
 */
export function avviaGoccia({ barra, lente, voci, posto, vai, prepara }: Opzioni): Goccia {
  const ultima = voci.length - 1;
  const calma = matchMedia("(prefers-reduced-motion: reduce)");
  const ferme = () => calma.matches || document.documentElement.dataset.movimento === "ridotto";
  const sposta = document.querySelector("#lente feDisplacementMap");

  let corpo: Molla = { x: Math.max(0, posto), v: 0 };
  let presa: Molla = { x: 1, v: 0 };
  let meta = corpo.x;
  let sotto = posto;
  let dito: { id: number; x: number; scarto: number; da: number; quando: number } | null = null;
  let riquadro = { sinistra: 0, voce: 1 };
  let fotogramma = 0;
  let prima = 0;
  let toccato = false; // il tocco è già stato gestito qui: il clic del collegamento va ignorato

  const scrivi = () => {
    const { sx, sy } = ferme() ? { sx: 1, sy: 1 } : deforma(corpo.v);
    lente.style.transform = `translateX(${(corpo.x * 100).toFixed(2)}%) scale(${(sx * presa.x).toFixed(4)}, ${(sy * presa.x).toFixed(4)})`;
  };
  const accendi = (i: number) => {
    if (i === sotto) return;
    voci[sotto]?.removeAttribute("data-sotto");
    voci[i]?.setAttribute("data-sotto", "");
    sotto = i;
  };
  const vicina = (x: number) => Math.max(0, Math.min(ultima, Math.round(x)));

  const passo = (ora: number) => {
    const secondi = prima ? (ora - prima) / 1000 : 1 / 60;
    prima = ora;
    presa = ferme() ? { x: 1, v: 0 } : avanza(presa, dito ? PRESA : 1, secondi);
    if (dito) {
      // Uno a uno col dito. Al tocco la distanza iniziale si chiude in pochi fotogrammi, senza salti.
      const resta = ferme() ? 0 : dito.scarto * Math.exp(-(ora - dito.da) / AGGANCIO) ** 2;
      const x = elastico(dito.x + resta, 0, ultima);
      const v = (x - corpo.x) / Math.max(secondi, 0.004);
      corpo = { x, v: corpo.v + (v - corpo.v) * 0.35 };
    } else if (ferme()) corpo = { x: meta, v: 0 };
    else corpo = avanza(corpo, meta, secondi);

    if (!dito && ferma(corpo, meta) && ferma(presa, 1)) {
      corpo = { x: meta, v: 0 };
      presa = { x: 1, v: 0 };
      fotogramma = 0;
      prima = 0;
      scrivi();
      return;
    }
    scrivi();
    fotogramma = requestAnimationFrame(passo);
  };
  const corri = () => {
    if (!fotogramma) fotogramma = requestAnimationFrame(passo);
  };

  const dove = (e: PointerEvent) => (e.clientX - riquadro.sinistra) / riquadro.voce - 0.5;

  const giu = (e: PointerEvent) => {
    // Tasto destro, rotellina e ctrl+clic restano del browser: aprono in un'altra scheda.
    if (dito || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const r = voci[0].getBoundingClientRect();
    const f = voci[ultima].getBoundingClientRect();
    riquadro = { sinistra: r.left, voce: (f.right - r.left) / voci.length };
    barra.setPointerCapture(e.pointerId);
    const x = dove(e);
    dito = { id: e.pointerId, x, scarto: corpo.x - x, da: performance.now(), quando: e.timeStamp };
    toccato = true;
    barra.dataset.preso = "";
    if (sposta?.hasAttribute("scale") && !ferme()) sposta.setAttribute("scale", String(FORZA * RIFRAZIONE));
    const i = vicina(x);
    if (i !== sotto) prepara(i);
    accendi(i);
    corri();
  };
  const segue = (e: PointerEvent) => {
    if (dito?.id !== e.pointerId) return;
    dito.x = dove(e);
    const i = vicina(dito.x);
    if (i !== sotto) {
      accendi(i);
      prepara(i);
      navigator.vibrate?.(8);
    }
  };
  const lascia = (e: PointerEvent) => {
    if (dito?.id !== e.pointerId) return;
    dito.x = dove(e);
    // Vale la voce sotto al dito: è quella accesa mentre si trascina.
    meta = vicina(dito.x);
    dito = null;
    delete barra.dataset.preso;
    if (sposta?.hasAttribute("scale")) sposta.setAttribute("scale", String(FORZA));
    accendi(meta);
    corri();
    vai(meta);
    // Il clic, se arriva, arriva subito dopo.
    setTimeout(() => (toccato = false), 60);
  };
  const clic = (e: MouseEvent) => {
    if (toccato && e.detail > 0) e.preventDefault();
  };
  const no = (e: Event) => e.preventDefault();

  barra.addEventListener("pointerdown", giu);
  barra.addEventListener("pointermove", segue);
  barra.addEventListener("pointerup", lascia);
  barra.addEventListener("pointercancel", lascia);
  barra.addEventListener("click", clic, true);
  barra.addEventListener("dragstart", no);

  return {
    porta(i) {
      if (dito || i < 0) return;
      accendi(i);
      // Alla prima comparsa e quando si torna da un'altra zona non c'è niente da animare.
      if (i === meta && !fotogramma) return;
      meta = i;
      corri();
    },
    smonta() {
      cancelAnimationFrame(fotogramma);
      barra.removeEventListener("pointerdown", giu);
      barra.removeEventListener("pointermove", segue);
      barra.removeEventListener("pointerup", lascia);
      barra.removeEventListener("pointercancel", lascia);
      barra.removeEventListener("click", clic, true);
      barra.removeEventListener("dragstart", no);
    },
  };
}
