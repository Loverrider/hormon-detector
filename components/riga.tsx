import Link from "next/link";
import type { ReactNode } from "react";
import { colore, conSegno } from "@/lib/colore";
import { HORMONES, testoArea, testoOrmone } from "@/lib/content";
import type { AreaId, Causa, HormoneResult } from "@/lib/engine";
import { type ZonaId, ZONA_NOME } from "@/lib/zone";
import { IconaAvanti, IconaFreccia } from "./icone";

const FORME = { su: "M12 19V5m0 0-6 6m6-6 6 6", giu: "M12 5v14m0 0 6-6m-6 6-6-6", stabile: "M6 12h12" } as const;
export type Forma = keyof typeof FORME;
const DICE: Record<Forma, string> = { su: "sale", giu: "scende", stabile: "fermo" };

/** La freccia dice dove va l'ormone, il colore se ti conviene. */
export function Segno({ forma, valore, className = "size-5" }: { forma: Forma; valore: number; className?: string }) {
  return (
    <span className="shrink-0 transition-colors duration-300" style={{ color: colore(valore) }}>
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={FORME[forma]} />
      </svg>
      <span className="sr-only">{DICE[forma]}</span>
    </span>
  );
}

/** Da −100 a +100 con lo zero al centro: a sinistra contro, a destra a favore. */
export function Misura({ valore, className = "w-16 sm:w-28" }: { valore: number; className?: string }) {
  const lato = valore < 0 ? "right-1/2 origin-right rounded-l-full" : "left-1/2 origin-left rounded-r-full";
  return (
    <span className="flex shrink-0 items-center gap-2.5">
      <span className={`relative h-1.5 rounded-full bg-white/10 ${className}`} aria-hidden>
        <span
          className={`absolute inset-y-0 w-1/2 transition-[scale,background-color] duration-400 ease-liquido ${lato}`}
          style={{ background: colore(valore), scale: `${Math.max(0.03, Math.abs(valore) / 100)} 1` }}
        />
        <span className="absolute -inset-y-0.5 left-1/2 w-px bg-white/45" />
      </span>
      <span className="w-9 text-right font-bold">{conSegno(valore)}</span>
    </span>
  );
}

/** Una riga con il suo peso. Si apre sul posto se ha figli, porta a un'altra pagina se ha `href`. */
export function RigaImpatto({
  forma,
  valore,
  nome,
  testo,
  href,
  children,
}: {
  forma?: Forma;
  valore: number;
  nome: string;
  testo: string;
  href?: string;
  children?: ReactNode;
}) {
  const testa = (
    <>
      {forma && <Segno forma={forma} valore={valore} />}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{nome}</span>
        <span className="block text-[0.9375rem] text-testo-2">{testo}</span>
      </span>
      <Misura valore={valore} className="w-14 max-[22rem]:hidden sm:w-24" />
    </>
  );
  if (href) {
    return (
      <li>
        <Link href={href} className="riga">
          {testa}
          <IconaAvanti className="-mr-1 size-4 shrink-0 text-testo-3" />
        </Link>
      </li>
    );
  }
  if (!children) {
    return (
      <li>
        <div className="riga">{testa}</div>
      </li>
    );
  }
  return (
    <li>
      <details>
        <summary className="riga">
          {testa}
          <IconaFreccia className="freccia -mr-1 size-4" />
        </summary>
        <div className={`px-4 pt-1 pb-4 ${forma ? "sm:pl-[3.1rem]" : ""}`}>{children}</div>
      </details>
    </li>
  );
}

export const RigaOrmone = ({ o, href, children }: { o: Pick<HormoneResult, "id" | "valore" | "livello">; href?: string; children?: ReactNode }) => (
  <RigaImpatto forma={o.livello} valore={o.valore} nome={HORMONES[o.id].nome} testo={testoOrmone(o)} href={href}>
    {children}
  </RigaImpatto>
);

export const RigaZona = ({ id, valore, children }: { id: AreaId; valore: number; children?: ReactNode }) => (
  <RigaImpatto valore={valore} nome={ZONA_NOME[id as ZonaId] ?? "Muscoli"} testo={testoArea(id, valore)}>
    {children}
  </RigaImpatto>
);

/** Prima quelli che si muovono di più. */
export const perPeso = <T extends { valore: number }>(l: T[]): T[] => [...l].sort((a, b) => Math.abs(b.valore) - Math.abs(a.valore));

export function Cause({ cause }: { cause: Causa[] }) {
  if (cause.length === 0) return <p className="text-[0.9375rem] text-testo-2">Niente in questo pasto lo muove.</p>;
  return (
    <ul className="grid gap-1 text-[0.9375rem]">
      {cause.slice(0, 4).map((c) => (
        <li key={c.testo} className="flex gap-3">
          <span className="w-9 shrink-0 text-right font-semibold">{conSegno(c.peso)}</span>
          <span className="text-testo-2">{c.testo}</span>
        </li>
      ))}
    </ul>
  );
}
