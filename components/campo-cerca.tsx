"use client";

import type { ComponentProps, ReactNode, RefObject } from "react";
import { IconaCerca, IconaChiudi } from "./icone";

/** Barra di ricerca: lente a sinistra, svuota a destra, spazio per un comando in più. */
export function CampoCerca({
  testo,
  setTesto,
  etichetta,
  rif,
  dopo,
  ...input
}: Omit<ComponentProps<"input">, "value" | "onChange"> & {
  testo: string;
  setTesto: (t: string) => void;
  etichetta: string;
  rif?: RefObject<HTMLInputElement | null>;
  dopo?: ReactNode;
}) {
  return (
    <div className="campo flex min-h-13 items-center p-0 pl-3.5">
      <IconaCerca className="size-5 shrink-0 text-testo-3" />
      <input
        ref={rif}
        type="search"
        aria-label={etichetta}
        value={testo}
        onChange={(e) => setTesto(e.target.value)}
        maxLength={300}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        {...input}
        className="h-13 min-w-0 flex-1 bg-transparent px-2.5 text-[1.0625rem] outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {testo && (
        <button type="button" onClick={() => setTesto("")} aria-label="Svuota la ricerca" className="grid size-11 shrink-0 place-items-center rounded-xl text-testo-2 hover:text-testo">
          <IconaChiudi className="size-4.5" />
        </button>
      )}
      {dopo}
    </div>
  );
}
