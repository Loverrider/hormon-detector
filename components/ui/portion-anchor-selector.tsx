"use client";

import { type ReactNode, useId } from "react";
import type { Segno } from "@/lib/ancore";
import { SEGNI } from "../icone";

export type Opzione = { nome: string; misura: string; quanto: string; segno: Segno };

/** Scelta di una quantità con le misure di casa: pizzichi, bustine, piatti. I grammi stanno in secondo piano. */
export function PortionAnchorSelector({
  titolo,
  nota,
  opzioni,
  scelta,
  scegli,
  accanto,
}: {
  titolo: string;
  nota?: ReactNode;
  opzioni: Opzione[];
  /** Indice dell'ancora scelta, null se la quantità non corrisponde a nessuna. */
  scelta: number | null;
  scegli: (i: number) => void;
  accanto?: ReactNode;
}) {
  const id = useId();
  const tre = opzioni.length === 3;
  return (
    <fieldset className="min-w-0">
      <div className="flex min-h-7 items-center justify-between gap-4 pb-2">
        <legend className="contents">
          <span className="font-semibold">{titolo}</span>
        </legend>
        {accanto ?? (nota && <span className="text-right text-[0.9375rem] leading-snug text-testo-2">{nota}</span>)}
      </div>
      <div className={`grid gap-2 ${tre ? "grid-cols-3" : "grid-cols-1 min-[23rem]:grid-cols-2"}`}>
        {opzioni.map((o, i) => {
          const Icona = SEGNI[o.segno];
          return (
            <label key={o.nome} className={`ancora ${tre ? "ancora-alta" : ""}`}>
              <input type="radio" name={id} className="sr-only" checked={scelta === i} onChange={() => scegli(i)} />
              <Icona className="size-7 text-testo-2" />
              <span className="min-w-0">
                <span className={`block font-semibold ${tre ? "max-[22rem]:text-[0.75rem]" : ""}`}>{o.nome}</span>
                <span className="block text-[0.875rem] text-testo-2">{o.misura}</span>
                <span className="block text-[0.875rem] text-testo-3">{o.quanto}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
