"use client";

import { useOptimistic, useTransition } from "react";
import { cambiaPreferito } from "@/app/actions";
import { avvisa } from "@/lib/avvisi";
import { IconaStella } from "./icone";

export function Preferito({ id, nome, dentro }: { id: string; nome: string; dentro: boolean }) {
  const [vero, setVero] = useOptimistic(dentro);
  const [, avvia] = useTransition();
  return (
    <button
      type="button"
      className="tasto"
      aria-pressed={vero}
      aria-label={`${nome} fra i preferiti`}
      onClick={() =>
        avvia(async () => {
          setVero(!vero);
          const r = await cambiaPreferito(id, !vero);
          avvisa(r?.errore ?? (vero ? "Tolto dai preferiti." : "Nei preferiti: lo trovi in cima a Pasto."));
        })
      }
    >
      <IconaStella piena={vero} />
    </button>
  );
}
