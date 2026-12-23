import type { ReactNode } from "react";
import { colore, conSegno } from "@/lib/colore";
import { HORMONES, testoOrmone } from "@/lib/content";
import type { Causa, HormoneResult } from "@/lib/engine";
import { IconaFreccia } from "./icone";

const FORME = {
  su: "M12 19V5m0 0-6 6m6-6 6 6",
  giu: "M12 5v14m0 0 6-6m-6 6-6-6",
  stabile: "M7 9h10M7 15h10",
} as const;
export type Forma = keyof typeof FORME;
const DICE: Record<Forma, string> = { su: "sale", giu: "scende", stabile: "fermo" };

/** La freccia dice dove va l'ormone, il colore se ti conviene. */
export function Segno({ forma, valore, className = "size-9" }: { forma: Forma; valore: number; className?: string }) {
  return (
    <span
      className={`scorre grid shrink-0 place-items-center rounded-full text-nero transition-colors duration-500 ${className}`}
      style={{ background: colore(valore) }}
    >
      <svg viewBox="0 0 24 24" className="size-3/5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={FORME[forma]} />
      </svg>
      <span className="sr-only">{DICE[forma]}</span>
    </span>
  );
}

/** Quanto pesa, da 0 a 100: la barra parte sempre da sinistra, il segno sta nel numero. */
export function Misura({ valore, className = "w-20 sm:w-32" }: { valore: number; className?: string }) {
  return (
    <span className="flex items-center gap-3">
      <span className={`relative h-1.5 overflow-hidden rounded-r-full bg-white/12 ${className}`} aria-hidden>
        <span
          className="scorre absolute inset-0 origin-left rounded-r-full transition-[scale,background-color] duration-500 ease-liquido"
          style={{ background: colore(valore), scale: `${Math.max(0.02, Math.abs(valore) / 100)} 1` }}
        />
      </span>
      <span className="w-9 text-right font-semibold tabular-nums">{conSegno(valore)}</span>
    </span>
  );
}

/** Riga con il dettaglio sotto al tocco. Senza figli resta una riga semplice. */
export function Riga({
  segno,
  valore,
  nome,
  testo,
  children,
}: {
  segno?: ReactNode;
  valore: number;
  nome: string;
  testo: string;
  children?: ReactNode;
}) {
  const testa = (
    <>
      {segno}
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-semibold">{nome}</span>
        <span className="block leading-snug text-testo-2">{testo}</span>
      </span>
      <Misura valore={valore} className="w-14 max-[23rem]:hidden sm:w-28" />
    </>
  );
  if (!children) return <li className="flex items-center gap-3.5 py-3">{testa}</li>;
  return (
    <li>
      <details>
        <summary className="flex items-center gap-3.5 rounded-xl py-3">
          {testa}
          <IconaFreccia className="freccia size-5" />
        </summary>
        <div className={`pt-1 pb-6 ${segno ? "sm:pl-[3.125rem]" : ""}`}>{children}</div>
      </details>
    </li>
  );
}

export const Righe = ({ children }: { children: ReactNode }) => <ul className="divide-y divide-filo">{children}</ul>;

/** Un ormone in una riga: freccia, nome, effetto, peso. */
export function RigaOrmone({ o, children }: { o: Pick<HormoneResult, "id" | "valore" | "livello">; children?: ReactNode }) {
  return (
    <Riga segno={<Segno forma={o.livello} valore={o.valore} />} valore={o.valore} nome={HORMONES[o.id].nome} testo={testoOrmone(o)}>
      {children}
    </Riga>
  );
}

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
