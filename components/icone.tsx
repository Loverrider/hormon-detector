import type { ReactNode } from "react";

const Svg = ({ children, className = "size-5" }: { children: ReactNode; className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

type P = { className?: string };

export const IconaGoccia = (p: P) => (
  <Svg {...p}>
    <path d="M12 3.2c3.6 4 6.2 7.2 6.2 10.7a6.2 6.2 0 0 1-12.4 0c0-3.500 2.600-6.700 6.200-10.700Z" />
    <path d="M9 14.300a3 3 0 0 0 3 3" />
  </Svg>
);
export const IconaDiario = (p: P) => (
  <Svg {...p}>
    <path d="M5 20V11M12 20V4M19 20v-6" />
  </Svg>
);
export const IconaOrmoni = (p: P) => (
  <Svg {...p}>
    <path d="m9.500 4 5 2.900v5.800l-5 2.900-5-2.900V6.900l5-2.900Z" />
    <path d="m14.500 12.700 2.800 1.900" />
    <circle cx="19" cy="16.200" r="2" />
  </Svg>
);
export const IconaProfilo = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.500 20.500c1-3.700 4-5.500 7.500-5.500s6.500 1.800 7.500 5.500" />
  </Svg>
);
export const IconaFoto = (p: P) => (
  <Svg {...p}>
    <path d="M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500v-9Z" />
    <circle cx="12" cy="12.800" r="3.400" />
  </Svg>
);
export const IconaChiudi = (p: P) => (
  <Svg {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Svg>
);
export const IconaFreccia = (p: P) => (
  <Svg {...p}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
);
