"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef } from "react";
import { colore } from "@/lib/colore";

const Ctx = createContext<(v: number | null) => void>(() => {});

/** Sfondo nero sfumato la cui luce prende il colore del risultato in pagina. */
export function Ambiente({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const imposta = useCallback((v: number | null) => {
    ref.current?.style.setProperty("--luce", v === null ? "#7d868c" : colore(v));
  }, []);
  return (
    <Ctx value={imposta}>
      <div ref={ref} className="luce" aria-hidden>
        <i />
        <i />
      </div>
      {children}
    </Ctx>
  );
}

/** Tinge l'ambiente finché chi la usa resta montato. */
export function useLuce(valore: number | null) {
  const imposta = useContext(Ctx);
  useEffect(() => imposta(valore), [imposta, valore]);
  useEffect(() => () => imposta(null), [imposta]);
}

export function Luce({ valore }: { valore: number }) {
  useLuce(valore);
  return null;
}
