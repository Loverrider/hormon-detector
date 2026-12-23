"use client";

import { useState } from "react";
import { colorePunteggio } from "@/lib/colore";
import { giudizioPunteggio } from "@/lib/engine";

export type GiornoGrafico = { giorno: string; nome: string; corto: string; lettera: string; punteggio: number | null; pasti: number };

/** Media del giorno rispetto a 50, la metà della scala: sopra a favore, sotto contro. */
export function GraficoDiario({ giorni }: { giorni: GiornoGrafico[] }) {
  const [scelto, setScelto] = useState(() => giorni.findLastIndex((g) => g.punteggio !== null));
  const s = giorni[scelto];
  return (
    <div className="piano px-4 pt-5 pb-3 sm:px-7 sm:pt-6">
      <p className="mb-6 flex min-h-7 flex-wrap items-baseline justify-between gap-x-6" aria-live="polite">
        {s?.punteggio != null ? (
          <>
            <span className="text-lg font-semibold">
              {s.nome}: {s.punteggio}, {giudizioPunteggio(s.punteggio).toLowerCase()}
            </span>
            <span className="text-testo-2">Media di {s.pasti === 1 ? "1 pasto" : `${s.pasti} pasti`}</span>
          </>
        ) : (
          <span className="text-testo-2">{s ? `${s.nome}: nessun pasto` : ""}</span>
        )}
      </p>
      <div className="relative grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-1.5">
        <div className="relative h-56 text-sm text-testo-3 tabular-nums" aria-hidden>
          <span className="absolute top-0 right-0 -translate-y-1/2">100</span>
          <span className="absolute top-1/2 right-0 -translate-y-1/2">50</span>
          <span className="absolute right-0 bottom-0 translate-y-1/2">0</span>
        </div>
        <div className="relative">
          <div className="absolute inset-x-0 top-0 h-px bg-white/8" aria-hidden />
          <div className="absolute inset-x-0 top-56 h-px bg-white/8" aria-hidden />
          <div className="absolute inset-x-0 top-28 border-t-[1.5px] border-dashed border-white/35" aria-hidden />
          {/* Il giorno segue il dito o il mouse: su telefono le colonne sono strette per un tocco preciso. */}
          <ol
            className="grid touch-pan-y"
            style={{ gridTemplateColumns: `repeat(${giorni.length}, minmax(0, 1fr))` }}
            onPointerMove={(e) => {
              const q = e.currentTarget.getBoundingClientRect();
              const i = Math.floor(((e.clientX - q.left) / q.width) * giorni.length);
              setScelto(Math.max(0, Math.min(giorni.length - 1, i)));
            }}
          >
            {giorni.map((g, i) => {
              const v = g.punteggio === null ? 0 : g.punteggio - 50;
              return (
                <li key={g.giorno}>
                  <button
                    type="button"
                    onFocus={() => setScelto(i)}
                    onClick={() => setScelto(i)}
                    aria-label={g.punteggio === null ? `${g.nome}, nessun pasto` : `${g.nome}, ${g.punteggio} su 100`}
                    className={`block w-full rounded-lg transition-colors ${i === scelto ? "bg-white/8" : ""}`}
                  >
                    <span className="relative block h-56">
                      {g.punteggio === null ? (
                        <span className="absolute top-1/2 left-1/2 size-1.5 -translate-1/2 rounded-full bg-[#5a5c62]" />
                      ) : (
                        <span
                          className="absolute left-1/2 w-[min(24px,64%)] -translate-x-1/2"
                          style={{
                            top: v >= 0 ? `${50 - v}%` : "50%",
                            height: `${Math.max(1.5, Math.abs(v))}%`,
                            background: colorePunteggio(g.punteggio),
                            borderRadius: v >= 0 ? "4px 4px 0 0" : "0 0 4px 4px",
                          }}
                        />
                      )}
                    </span>
                    <span className={`block pt-2 pb-1.5 text-center text-sm leading-tight tabular-nums ${i === scelto ? "font-bold" : "text-testo-3"}`}>
                      <span className="block text-xs">{g.lettera}</span>
                      {g.corto}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
