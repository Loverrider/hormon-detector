import type { ReactNode } from "react";
import type { Segno } from "@/lib/ancore";

type P = { className?: string };

const icona = (disegno: ReactNode) =>
  function Icona({ className = "size-5" }: P) {
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {disegno}
      </svg>
    );
  };

// Le cinque sezioni -----------------------------------------------------------------------------
export const IconaCibi = icona(
  <path d="M12 7.300C10.900 5.800 9.100 5.300 7.500 6 5.300 7 4.700 9.700 5.300 12.600c.8 3.700 2.700 7 4.700 7 .8 0 1.200-.4 2-.4s1.200.4 2 .4c2 0 3.900-3.300 4.700-7 .6-2.900 0-5.600-2.200-6.600-1.600-.7-3.400-.2-4.500 1.300Zm0 0c0-2 .8-3.500 2.400-4.300" />,
);
export const IconaPasto = icona(<path d="M5 3v5a3 3 0 0 0 6 0V3M8 3v18M19 14V3c-2.500 1-4 3.500-4 7v4h4Zm0 0v7" />);
export const IconaDiario = icona(<path d="M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 3v4M16 3v4M4 10.500h16M8 15h5" />);
export const IconaAnalisi = icona(
  <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7.500 12.500h1.800l1.700-4.300 2.200 7.600 1.600-3.300h1.700" />,
);
export const IconaProfilo = icona(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.500 20.500c1-3.700 4-5.500 7.500-5.500s6.500 1.800 7.500 5.500" />
  </>,
);

// Comandi ---------------------------------------------------------------------------------------
export const IconaFoto = icona(
  <>
    <path d="M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500v-9Z" />
    <circle cx="12" cy="12.800" r="3.400" />
  </>,
);
export const IconaChiudi = icona(<path d="m6 6 12 12M18 6 6 18" />);
export const IconaFreccia = icona(<path d="m6 9 6 6 6-6" />);
export const IconaAvanti = icona(<path d="m9 5.500 6.500 6.500L9 18.500" />);
export const IconaIndietro = icona(<path d="M15 5.500 8.500 12l6.500 6.500" />);
export const IconaCerca = icona(<path d="M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13Zm4.700-1.800L20 20" />);
export const IconaPiu = icona(<path d="M12 6v12M6 12h12" />);
export const IconaMeno = icona(<path d="M6 12h12" />);
export const IconaSpunta = icona(<path d="m5.500 12.500 4.300 4.300L18.500 8" />);
export const IconaCestino = icona(<path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7M10.300 10.500v5.500M13.700 10.500v5.500" />);
export const IconaScintille = icona(<path d="M11 5.500 12.700 10l4.300 1.700-4.300 1.700L11 18l-1.700-4.600L5 11.700 9.300 10 11 5.500ZM18.500 3.500v4M16.500 5.500h4" />);
export const IconaStella = ({ className = "size-5", piena = false }: P & { piena?: boolean }) => (
  <svg viewBox="0 0 24 24" className={className} fill={piena ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden>
    <path d="m12 4 2.500 5.100 5.600.8-4 4 .9 5.600-5-2.700-5 2.700.9-5.600-4-4 5.600-.8L12 4Z" />
  </svg>
);

// Misure di casa --------------------------------------------------------------------------------
export const SEGNI: Record<Segno, (p: P) => ReactNode> = {
  cucchiaino: icona(<path d="M8 3.700c1.800-.7 3.900.5 4.700 2.700s0 4.300-1.800 5c-1.800.6-3.900-.6-4.700-2.700-.8-2.200 0-4.400 1.800-5Zm2.900 7.700L15.500 21" />),
  cucchiaio: icona(<path d="M12 2.800c2.200 0 3.800 2.100 3.800 4.800s-1.600 4.900-3.800 4.900-3.800-2.200-3.800-4.900S9.800 2.800 12 2.800Zm0 9.700v8.700" />),
  bustina: icona(<path d="M6 3.500h12v17H6v-17ZM6 7h12M10 12h4M10 15h4" />),
  piatto: icona(
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
    </>,
  ),
  pugno: icona(
    <path d="M6 11.500V8.300a1.700 1.700 0 0 1 3.400 0V10m0-1.700V7a1.700 1.700 0 0 1 3.400 0v3m0-2.500a1.700 1.700 0 0 1 3.400 0V10m0-1.300a1.500 1.500 0 0 1 3 0V14c0 3.500-2.500 6-6 6h-1.400C8.400 20 6 17.700 6 14.500v-3h5a1.900 1.900 0 0 1 0 3.800H9.300" />,
  ),
  bicchiere: icona(<path d="M6.300 4h11.400l-1.300 16H7.600L6.300 4Zm.6 6.500h10.200" />),
  tazza: icona(<path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9Zm11 1.500h1.300a2.300 2.300 0 0 1 0 4.700H16M8.500 4v2M12.500 4v2" />),
  fetta: icona(<path d="M6 11c-1.700-.5-2-2.700-1-4.200C6 5.200 8 4.700 12 4.700s6 .5 7 2.100c1 1.500.7 3.700-1 4.200v7a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 18v-7Z" />),
  pezzo: icona(<circle cx="12" cy="12" r="6.500" />),
  goccia: icona(<path d="M12 3.500c3 3.800 5.500 6.900 5.500 10.100a5.500 5.500 0 0 1-11 0C6.500 10.400 9 7.300 12 3.500Z" />),
};
