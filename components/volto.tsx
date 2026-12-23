"use client";

import { useEffect, useRef } from "react";
import type { Valori, Volto as Tela } from "@/lib/volto";

/**
 * Il volto a linee di livello. La tela nasce e muore con il componente; se WebGL manca o cade
 * resta visibile l'immagine ferma del CSS.
 */
export function Volto({ valori, className = "" }: { valori: Valori; className?: string }) {
  const casa = useRef<HTMLDivElement>(null);
  const tela = useRef<Tela | null>(null);
  const ultimi = useRef(valori);

  useEffect(() => {
    ultimi.current = valori;
    tela.current?.aggiorna(valori);
  }, [valori]);

  useEffect(() => {
    const dove = casa.current;
    if (!dove) return;
    let via = false;
    const canvas = document.createElement("canvas");
    // Il disegno si prepara dopo il primo dipinto: titolo e modulo non aspettano.
    import("@/lib/volto").then(({ montaVolto }) => {
      if (via) return;
      dove.append(canvas);
      tela.current = montaVolto(canvas, ultimi.current, () => {
        canvas.remove();
        delete dove.dataset.vivo;
      });
      if (tela.current) dove.dataset.vivo = "";
      else canvas.remove();
    });
    return () => {
      via = true;
      tela.current?.smonta();
      tela.current = null;
      canvas.remove();
      delete dove.dataset.vivo;
    };
  }, []);

  return <div ref={casa} className={`volto ${className}`} aria-hidden />;
}
