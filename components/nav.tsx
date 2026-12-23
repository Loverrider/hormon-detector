"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconaDiario, IconaGoccia, IconaOrmoni, IconaProfilo } from "./icone";
import { Lente } from "./lente";

const VOCI = [
  { href: "/app", nome: "Analizza", Icona: IconaGoccia },
  { href: "/app/diario", nome: "Diario", Icona: IconaDiario },
  { href: "/ormoni", nome: "Ormoni", Icona: IconaOrmoni },
  { href: "/app/profilo", nome: "Profilo", Icona: IconaProfilo },
];

/** Barra di navigazione in vetro: in basso su telefono, in alto su schermi grandi. */
export function Dock() {
  const path = usePathname();
  const i = path.startsWith("/app/pasto") ? 1 : VOCI.findIndex((v) => v.href === path);
  return (
    <nav
      aria-label="Principale"
      className="pointer-events-none fixed inset-x-0 bottom-[max(0.9rem,env(safe-area-inset-bottom))] z-30 flex justify-center px-4 sm:top-4 sm:bottom-auto"
    >
      <Lente className="pointer-events-auto rounded-[30px] p-1.5">
        <ul className="relative grid grid-cols-4">
          {i >= 0 && (
            <li
              aria-hidden
              className="absolute inset-y-0 left-0 w-1/4 rounded-3xl bg-white/[0.14] shadow-[inset_0_1px_0_rgb(255_255_255/0.28)] transition-transform duration-500 ease-liquido"
              style={{ transform: `translateX(${i * 100}%)` }}
            />
          )}
          {VOCI.map(({ href, nome, Icona }, k) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={k === i ? "page" : undefined}
                className={`relative flex h-14 w-20 flex-col items-center justify-center gap-0.5 rounded-3xl text-[0.8125rem] font-medium transition-colors sm:h-12 sm:w-32 sm:flex-row sm:gap-2 sm:text-[0.9375rem] ${
                  k === i ? "text-testo" : "text-testo-2 hover:text-testo"
                }`}
              >
                <Icona />
                {nome}
              </Link>
            </li>
          ))}
        </ul>
      </Lente>
    </nav>
  );
}

export function Marchio({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="largo flex items-center gap-2 text-lg whitespace-nowrap">
      <IconaGoccia className="size-6" />
      Hormon Detector
    </Link>
  );
}

/** Intestazione delle pagine pubbliche. */
export function Testata() {
  return (
    <header className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
      <Marchio />
      <nav aria-label="Principale" className="flex items-center gap-1 sm:gap-3">
        <Link href="/ormoni" className="hidden min-h-11 items-center px-3 text-testo-2 hover:text-testo sm:flex">
          Gli ormoni
        </Link>
        <Link href="/login" className="btn btn-vetro">
          Accedi
        </Link>
      </nav>
    </header>
  );
}
