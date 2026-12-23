"use client";

import { useState } from "react";
import { AREA_ORDER, AREAS, testoArea } from "@/lib/content";
import { type AreaId, type AreaResult, giudizio } from "@/lib/engine";
import { Barra, Cause } from "./barre";
import { Volto } from "./volto";

/** Gli effetti degli ormoni sull'aspetto: volto e lista restano sincronizzati. */
export function Look({ aree }: { aree: AreaResult[] }) {
  const per = Object.fromEntries(aree.map((a) => [a.id, a])) as Record<AreaId, AreaResult>;
  const [attiva, setAttiva] = useState<AreaId>(
    () => [...aree].sort((a, b) => Math.abs(b.valore) - Math.abs(a.valore))[0].id,
  );
  const valori = Object.fromEntries(aree.map((a) => [a.id, a.valore])) as Record<AreaId, number>;

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-12">
      <Volto
        valori={valori}
        attiva={attiva}
        onScegli={setAttiva}
        className="mx-auto w-full max-w-64 self-start md:sticky md:top-28 md:max-w-none"
      />
      <ul className="divide-y divide-white/[0.07]">
        {AREA_ORDER.map((id) => {
          const a = per[id];
          const aperta = attiva === id;
          return (
            <li key={id}>
              <button
                type="button"
                aria-expanded={aperta}
                onClick={() => setAttiva(id)}
                className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2.5 py-4 text-left"
              >
                <span className="font-semibold">{AREAS[id].nome}</span>
                <span className="text-sm sm:text-base">{giudizio(a.valore)}</span>
                <span className="col-span-2">
                  <Barra valore={a.valore} />
                </span>
              </button>
              <div
                className="grid transition-[grid-template-rows] duration-500 ease-liquido"
                style={{ gridTemplateRows: aperta ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden" inert={!aperta}>
                  <div className="pb-5">
                    <p>{testoArea(id, a.valore)}</p>
                    <p className="mt-1 mb-4 text-sm text-testo-3">{AREAS[id].tempi}</p>
                    <Cause cause={a.cause} />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
