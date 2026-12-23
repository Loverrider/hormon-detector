"use client";

import { useState } from "react";
import { colore, daPunteggio } from "@/lib/colore";
import { giudizioPunteggio } from "@/lib/engine";

export type GiornoGrafico = { giorno: string; nome: string; corto: string; punteggio: number | null; pasti: number };

/** Media del giorno rispetto alla metà della scala: sopra 50 a favore, sotto 50 contro. */
export function GraficoDiario({ giorni }: { giorni: GiornoGrafico[] }) {
  const ultimo = giorni.findLastIndex((g) => g.punteggio !== null);
  const [scelto, setScelto] = useState(ultimo);
  const s = giorni[scelto];
  return (
    <div>
      <p className="mb-5 min-h-6" aria-live="polite">
        {s && s.punteggio !== null ? (
          <>
            <span className="font-semibold">
              {s.nome}: {s.punteggio} punti.
            </span>{" "}
            <span className="text-testo-2">
              {giudizioPunteggio(s.punteggio)}, {s.pasti === 1 ? "1 pasto" : `${s.pasti} pasti`}
            </span>
          </>
        ) : (
          <span className="text-testo-2">{s ? `${s.nome}: nessun pasto` : ""}</span>
        )}
      </p>
      <div className="relative">
        <div className="absolute inset-x-0 top-[5.5rem] h-px bg-white/25" aria-hidden />
        <ol className="grid" style={{ gridTemplateColumns: `repeat(${giorni.length}, minmax(0, 1fr))` }}>
          {giorni.map((g, i) => {
            const v = g.punteggio === null ? 0 : g.punteggio - 50;
            return (
              <li key={g.giorno}>
                <button
                  type="button"
                  onMouseEnter={() => setScelto(i)}
                  onFocus={() => setScelto(i)}
                  onClick={() => setScelto(i)}
                  aria-label={g.punteggio === null ? `${g.nome}, nessun pasto` : `${g.nome}, ${g.punteggio} punti`}
                  className="block w-full rounded-xl"
                >
                  <span className="relative block h-44">
                    {g.punteggio === null ? (
                      <span className="absolute top-1/2 left-1/2 size-1.5 -translate-1/2 rounded-full bg-white/25" />
                    ) : (
                      <span
                        className="absolute left-1/2 w-[min(22px,62%)] -translate-x-1/2 transition-opacity"
                        style={{
                          top: v >= 0 ? `${50 - v}%` : "50%",
                          height: `${Math.max(2, Math.abs(v))}%`,
                          background: colore(daPunteggio(g.punteggio)),
                          borderRadius: v >= 0 ? "5px 5px 0 0" : "0 0 5px 5px",
                          opacity: i === scelto ? 1 : 0.62,
                        }}
                      />
                    )}
                  </span>
                  <span className={`block pb-1 text-center text-sm ${i === scelto ? "" : "text-testo-3"}`}>
                    {g.corto}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="mt-2 text-sm text-testo-3">La linea è a 50 punti: sopra il giorno ti ha aiutato, sotto ti ha frenato.</p>
    </div>
  );
}
