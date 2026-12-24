"use client";

import { useEffect, useState } from "react";
import { chiudiAvviso, useAvviso } from "@/lib/avvisi";

/** Dove compaiono gli avvisi: sopra alla barra. Restano finché ci si sta sopra col mouse o col fuoco. */
export function Avvisi() {
  const a = useAvviso();
  const [fermo, setFermo] = useState(false);
  useEffect(() => {
    if (!a || fermo) return;
    const t = setTimeout(() => chiudiAvviso(a.id), a.azione ? 8000 : 3500);
    return () => clearTimeout(t);
  }, [a, fermo]);
  return (
    <div role="status" aria-live="polite" className="avvisi pointer-events-none fixed inset-x-0 z-45 flex justify-center px-4">
      {a && (
        <div
          key={a.id}
          onPointerEnter={() => setFermo(true)}
          onPointerLeave={() => setFermo(false)}
          onFocus={() => setFermo(true)}
          onBlur={() => setFermo(false)}
          className={`avviso ${a.azione ? "pointer-events-auto" : ""} flex min-h-13 max-w-md items-center gap-2 rounded-xl border border-white/12 bg-piano-2 py-1 pr-1 pl-4 shadow-[0_14px_34px_-10px_rgb(0_0_0/0.8)]`}
        >
          <span className={`min-w-0 flex-1 py-2 leading-snug ${a.azione ? "" : "pr-3"}`}>{a.testo}</span>
          {a.azione && (
            <button
              type="button"
              className="min-h-11 shrink-0 rounded-lg px-3 font-bold hover:bg-white/8"
              onClick={() => {
                chiudiAvviso(a.id);
                setFermo(false);
                a.azione!.fai();
              }}
            >
              {a.azione.nome}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
