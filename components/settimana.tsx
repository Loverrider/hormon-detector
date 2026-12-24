"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { colorePunteggio } from "@/lib/colore";
import { giornoBreve } from "@/lib/date";
import type { Giornata } from "@/lib/medie";

const LETTERE = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];

/** I sette giorni con il loro voto. Dove non ci stanno tutti, il giorno scelto si porta al centro. */
export function Settimana({ giorni, scelto, oggi }: { giorni: Giornata[]; scelto: string; oggi: string }) {
  const fila = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    const f = fila.current;
    const q = f?.querySelector<HTMLElement>("[aria-current]");
    if (f && q) f.scrollLeft = q.offsetLeft - (f.clientWidth - q.offsetWidth) / 2;
  }, [scelto]);
  return (
    <ol ref={fila} data-scorre className="fila relative min-[24.375rem]:grid min-[24.375rem]:grid-cols-7">
      {giorni.map((g) => {
        const futuro = g.giorno > oggi;
        const dentro = (
          <>
            <span className="text-[0.8125rem] text-testo-2">{LETTERE[new Date(`${g.giorno}T12:00:00Z`).getUTCDay()]}</span>
            <span className="text-lg leading-6 font-bold">{Number(g.giorno.slice(8))}</span>
            <span className="text-[0.8125rem] leading-4 font-bold" style={{ color: g.voto === null ? undefined : colorePunteggio(g.voto) }}>
              {g.voto ?? <span className="text-testo-3">–</span>}
            </span>
          </>
        );
        return (
          <li key={g.giorno} className="min-w-11">
            {futuro ? (
              <span className="giorno opacity-40" aria-hidden>
                {dentro}
              </span>
            ) : (
              <Link
                href={`/diario?giorno=${g.giorno}`}
                scroll={false}
                className="giorno"
                aria-current={g.giorno === scelto ? "date" : undefined}
                aria-label={`${giornoBreve(g.giorno)}, ${g.voto === null ? "nessun pasto" : `voto ${g.voto}`}`}
              >
                {dentro}
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}
