"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { accendiVetro } from "@/lib/vetro";
import { IconaAccedi, IconaCibi, IconaDiario, IconaPasto, IconaProfilo } from "./icone";

const DENTRO = [
  { href: "/app", nome: "Pasto", Icona: IconaPasto },
  { href: "/app/diario", nome: "Diario", Icona: IconaDiario },
  { href: "/ormoni", nome: "Cibi", Icona: IconaCibi },
  { href: "/app/profilo", nome: "Profilo", Icona: IconaProfilo },
];
const FUORI = [
  { href: "/", nome: "Pasto", Icona: IconaPasto },
  { href: "/ormoni", nome: "Cibi", Icona: IconaCibi },
  { href: "/login", nome: "Accedi", Icona: IconaAccedi },
];

/** Barra in Liquid Glass. Si stringe scorrendo in giù e torna intera scorrendo in su. */
export function Barra({ utente }: { utente: boolean }) {
  const path = usePathname();
  const voci = path.startsWith("/app") || (utente && path !== "/" && path !== "/login") ? DENTRO : FUORI;
  const attiva = path.startsWith("/app/pasto") ? 1 : voci.findIndex((v) => v.href === path);
  const vetro = useRef<HTMLDivElement>(null);
  const lente = useRef<HTMLDivElement>(null);
  const [mini, setMini] = useState(false);

  useEffect(() => {
    const pagina = document.getElementById("pagina");
    if (lente.current && pagina) return accendiVetro(lente.current, pagina);
  }, []);

  useEffect(() => {
    let prima = scrollY;
    const scorri = () => {
      const y = Math.max(0, scrollY);
      // Il riflesso sul bordo gira mentre la pagina scorre.
      vetro.current?.style.setProperty("--angolo", `${(y * 0.12 - 50) % 360}deg`);
      if (Math.abs(y - prima) < 10) return;
      setMini(y > prima && y > 80);
      prima = y;
    };
    addEventListener("scroll", scorri, { passive: true });
    return () => removeEventListener("scroll", scorri);
  }, []);

  const luce = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    vetro.current?.style.setProperty("--x", `${e.clientX - r.left}px`);
  };

  return (
    <>
      <div className="sfuma" aria-hidden />
      <nav aria-label="Principale" className="barra">
        <div
          ref={vetro}
          className="vetro"
          data-mini={mini || undefined}
          style={{ "--voci": voci.length } as CSSProperties}
          onPointerMove={luce}
          onPointerDown={luce}
          onFocus={() => setMini(false)}
        >
          <div ref={lente} className="vetro-lente" />
          <div className="vetro-tinta" />
          <div className="vetro-luce" />
          <div className="vetro-bordo" />
          <ul className="barra-voci">
            {attiva >= 0 && <li aria-hidden className="barra-scelta" style={{ translate: `${attiva * 100}% 0` }} />}
            {voci.map(({ href, nome, Icona }, i) => (
              <li key={href}>
                <Link href={href} aria-current={i === attiva ? "page" : undefined}>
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
