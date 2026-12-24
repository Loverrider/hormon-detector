"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { avviaGoccia, type Goccia } from "@/lib/goccia";
import { accendiVetro } from "@/lib/vetro";
import { IconaAnalisi, IconaCibi, IconaDiario, IconaPasto, IconaProfilo } from "../icone";

export const VOCI = [
  { href: "/cibi", nome: "Cibi", Icona: IconaCibi },
  { href: "/pasto", nome: "Pasto", Icona: IconaPasto },
  { href: "/diario", nome: "Diario", Icona: IconaDiario },
  { href: "/analisi", nome: "Analisi", Icona: IconaAnalisi },
  { href: "/profilo", nome: "Profilo", Icona: IconaProfilo },
];

/**
 * Barra in vetro a cinque sezioni. Il dito trascina la lente lungo le voci; al rilascio una molla la
 * porta sulla più vicina e si cambia sezione. Vive nel layout dell'app: passando di pagina non si ricrea.
 */
export function LiquidGlassTabBar() {
  const path = usePathname();
  const router = useRouter();
  const attiva = VOCI.findIndex((v) => path === v.href || path.startsWith(`${v.href}/`));
  const vetro = useRef<HTMLDivElement>(null);
  const filtro = useRef<SVGFilterElement>(null);
  const lente = useRef<HTMLSpanElement>(null);
  const goccia = useRef<Goccia | null>(null);
  // Il punto di partenza si scrive una volta: da lì in poi la lente la muove solo la molla.
  const [partenza] = useState(attiva);

  useEffect(() => {
    if (vetro.current && filtro.current) return accendiVetro(vetro.current, filtro.current);
  }, []);
  useEffect(() => {
    if (!vetro.current || !lente.current) return;
    const g = avviaGoccia({
      barra: vetro.current,
      lente: lente.current,
      voci: [...vetro.current.querySelectorAll("a")],
      posto: partenza,
      vai: (i) => router.push(VOCI[i].href),
      prepara: (i) => router.prefetch(VOCI[i].href),
    });
    goccia.current = g;
    return g.smonta;
  }, [router, partenza]);
  useEffect(() => goccia.current?.porta(attiva), [attiva]);

  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter ref={filtro} id="lente" x="0" y="0" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage x="0" y="0" result="mappa" preserveAspectRatio="none" />
          <feDisplacementMap in="SourceGraphic" in2="mappa" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="sfuma" aria-hidden />
      <nav aria-label="Principale" className="barra">
        <div ref={vetro} className="vetro">
          <div className="vetro-lente" />
          <div className="vetro-corpo" />
          <div className="vetro-filo" />
          <span ref={lente} className="goccia" style={{ transform: `translateX(${Math.max(0, partenza) * 100}%)` }} hidden={attiva < 0} />
          <ul className="barra-voci">
            {VOCI.map(({ href, nome, Icona }, i) => (
              <li key={href}>
                <Link href={href} draggable={false} aria-current={i === attiva ? "page" : undefined} data-sotto={i === attiva ? "" : undefined}>
                  <Icona className="size-6" />
                  <span>{nome}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
}
