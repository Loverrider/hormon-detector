"use client";

import { type PointerEvent, type ReactNode, useEffect, useId, useRef } from "react";
import { IconaChiudi } from "../icone";

/**
 * Foglio dal basso, su <dialog> nativo: tiene il fuoco, si chiude con Esc, col tocco fuori e trascinandolo giù.
 * Mentre il dito è giù segue la posizione; al rilascio decide dalla distanza o dalla velocità.
 */
export function BottomSheet({
  aperto,
  chiudi,
  titolo,
  azione,
  children,
}: {
  aperto: boolean;
  chiudi: () => void;
  titolo: string;
  azione?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const tiro = useRef<{ y: number; ultimo: number; t: number; v: number } | null>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aperto && !d.open) d.showModal();
    if (!aperto && d.open) d.close();
  }, [aperto]);

  const muovi = (y: number) => {
    const d = ref.current!;
    d.style.transform = y ? `translateY(${y}px)` : "";
    d.style.setProperty("--velo", y ? String(Math.max(0, 1 - y / d.offsetHeight)) : "");
  };
  const giu = (e: PointerEvent) => {
    if (!matchMedia("(width < 48rem)").matches || e.button !== 0 || (e.target as Element).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    tiro.current = { y: e.clientY, ultimo: e.clientY, t: e.timeStamp, v: 0 };
    ref.current!.dataset.tira = "";
  };
  const segue = (e: PointerEvent) => {
    const g = tiro.current;
    if (!g) return;
    const passati = Math.max(1, e.timeStamp - g.t);
    Object.assign(g, { v: 0.6 * ((e.clientY - g.ultimo) / passati) + 0.4 * g.v, ultimo: e.clientY, t: e.timeStamp });
    const y = e.clientY - g.y;
    muovi(y > 0 ? y : y * 0.12);
  };
  const lascia = (e: PointerEvent) => {
    const g = tiro.current;
    const d = ref.current;
    if (!g || !d) return;
    tiro.current = null;
    delete d.dataset.tira;
    void d.offsetHeight; // la transizione riparte da dove è il foglio adesso
    muovi(0);
    const y = e.clientY - g.y;
    if (e.type === "pointerup" && (y > d.offsetHeight * 0.4 || (y > 24 && g.v > 0.5))) chiudi();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className="foglio"
      onClose={chiudi}
      onClick={(e) => {
        if (e.target === e.currentTarget) chiudi();
      }}
    >
      <div className="foglio-presa" onPointerDown={giu} onPointerMove={segue} onPointerUp={lascia} onPointerCancel={lascia}>
        <div className="flex min-h-[4.25rem] items-center justify-between gap-4 pt-3 pr-3 pl-5">
          <h2 id={id} className="text-xl [font-stretch:112%]">
            {titolo}
          </h2>
          <button type="button" className="tasto" onClick={chiudi} aria-label="Chiudi">
            <IconaChiudi />
          </button>
        </div>
      </div>
      <div className="foglio-corpo px-5 pt-1 pb-6">{children}</div>
      {azione && (
        <div className="shrink-0 border-t border-filo px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] *:w-full">{azione}</div>
      )}
    </dialog>
  );
}
