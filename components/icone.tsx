import type { ReactNode } from "react";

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

export const IconaPasto = icona(<path d="M5 3v5a3 3 0 0 0 6 0V3M8 3v18M19 14V3c-2.500 1-4 3.500-4 7v4h4Zm0 0v7" />);
export const IconaDiario = icona(<path d="M5 20v-8M12 20V4M19 20v-5" />);
export const IconaCibi = icona(<path d="M8 4v15m0 0-4-4m4 4 4-4M16 20V5m0 0-4 4m4-4 4 4" />);
export const IconaProfilo = icona(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.500 20.500c1-3.700 4-5.500 7.500-5.500s6.500 1.800 7.500 5.500" />
  </>,
);
export const IconaFoto = icona(
  <>
    <path d="M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500v-9Z" />
    <circle cx="12" cy="12.800" r="3.400" />
  </>,
);
export const IconaChiudi = icona(<path d="m6 6 12 12M18 6 6 18" />);
export const IconaFreccia = icona(<path d="m6 9 6 6 6-6" />);
export const IconaCerca = icona(<path d="M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13Zm4.700-1.800L20 20" />);
export const IconaPiu = icona(<path d="M12 6v12M6 12h12" />);
export const IconaMeno = icona(<path d="M6 12h12" />);
