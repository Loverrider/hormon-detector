"use client";

import { useEffect, useRef } from "react";
import type { Valori, Volto as Tela } from "@/lib/volto";

/**
 * Il volto della scansione. La tela nasce e muore con il componente; se WebGL manca o cade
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
    const ferma = () => {
      canvas.remove();
      delete dove.dataset.vivo;
    };
    import("@/lib/volto")
      .then(({ montaVolto }) => (via ? null : montaVolto(canvas, dove, ultimi.current, ferma)))
      .then((v) => {
        if (via || !v) return v?.smonta();
        dove.append(canvas);
        tela.current = v;
        v.aggiorna(ultimi.current);
        dove.dataset.vivo = "";
      })
      .catch(ferma); // senza rete o senza WebGL resta l'immagine
    return () => {
      via = true;
      tela.current?.smonta();
      tela.current = null;
      ferma();
    };
  }, []);

  return <div ref={casa} className={`volto ${className}`} aria-hidden />;
}
