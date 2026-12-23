import type { ReactNode } from "react";
import { colore, conSegno } from "@/lib/colore";
import type { Causa } from "@/lib/engine";
import { IconaFreccia } from "./icone";

const FORME = {
  su: "M12 19V5m0 0-6 6m6-6 6 6",
  giu: "M12 5v14m0 0 6-6m-6 6-6-6",
  stabile: "M7 9h10M7 15h10",
  piu: "M12 6v12M6 12h12",
  meno: "M6 12h12",
} as const;
export type Forma = keyof typeof FORME;

/** Il segno grande a inizio riga: la forma dice dove va, il colore se ti conviene. */
export function Segno({ forma, valore, className = "size-9" }: { forma: Forma; valore: number; className?: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full text-nero transition-colors duration-500 ${className}`}
      style={{ background: colore(valore) }}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="size-3/5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={FORME[forma]} />
      </svg>
    </span>
  );
}

/** Riga come nelle app che leggono le etichette: segno, nome, effetto. Il resto sta sotto il tocco. */
export function Riga({
  forma,
  valore,
  nome,
  testo,
  destra,
  children,
}: {
  forma: Forma;
  valore: number;
  nome: string;
  testo: string;
  destra?: string;
  children?: ReactNode;
}) {
  const testa = (
    <>
      <Segno forma={forma} valore={valore} />
      <span className="min-w-0">
        <span className="block leading-snug font-semibold">{nome}</span>
        <span className="block leading-snug text-testo-2">{testo}</span>
      </span>
      {destra ? <span className="text-right text-[0.9375rem] text-testo-3">{destra}</span> : <span />}
    </>
  );
  const griglia = "grid grid-cols-[auto_1fr_auto_auto] items-center gap-x-3.5 py-3";
  if (!children) return <li className={griglia}>{testa}</li>;
  return (
    <li>
      <details>
        <summary className={`${griglia} rounded-xl`}>
          {testa}
          <IconaFreccia className="freccia size-5" />
        </summary>
        <div className="pt-1 pb-5 pl-[3.125rem]">{children}</div>
      </details>
    </li>
  );
}

export const Righe = ({ children }: { children: ReactNode }) => <ul className="divide-y divide-filo">{children}</ul>;

export function Cause({ cause }: { cause: Causa[] }) {
  if (cause.length === 0) return <p className="text-testo-2">Niente in questo pasto lo muove.</p>;
  return (
    <ul className="grid gap-1">
      {cause.slice(0, 4).map((c) => (
        <li key={c.testo} className="flex gap-3">
          <span className="w-9 shrink-0 text-right font-semibold tabular-nums">{conSegno(c.peso)}</span>
          <span className="text-testo-2">{c.testo}</span>
        </li>
      ))}
    </ul>
  );
}
