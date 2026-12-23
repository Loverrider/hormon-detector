"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { accendiVetro } from "@/lib/vetro";
import { IconaCibi, IconaDiario, IconaPasto, IconaProfilo } from "./icone";

const VOCI = [
  { href: "/app", nome: "Pasto", Icona: IconaPasto },
  { href: "/app/diario", nome: "Diario", Icona: IconaDiario },
  { href: "/app/cibi", nome: "Cibi", Icona: IconaCibi },
  { href: "/app/profilo", nome: "Profilo", Icona: IconaProfilo },
];

/** Barra in vetro, ferma in basso. Vive nel layout dell'app: passando di pagina non si ricrea. */
export function Barra() {
  const path = usePathname();
  const attiva = path.startsWith("/app/pasto") ? 1 : VOCI.findIndex((v) => v.href === path);
  const vetro = useRef<HTMLDivElement>(null);
  const filtro = useRef<SVGFilterElement>(null);

  useEffect(() => {
    if (vetro.current && filtro.current) return accendiVetro(vetro.current, filtro.current);
  }, []);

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
          <ul className="barra-voci">
            {attiva >= 0 && <li aria-hidden className="barra-scelta" style={{ transform: `translateX(${attiva * 100}%)` }} />}
            {VOCI.map(({ href, nome, Icona }, i) => (
              <li key={href}>
                <Link href={href} aria-current={i === attiva ? "page" : undefined}>
                  <Icona className="size-6" />
                  {nome}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
}
