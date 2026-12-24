"use client";

import { useState } from "react";
import { colorePunteggio, num } from "@/lib/colore";
import { nomeGiorno } from "@/lib/date";
import { giudizioPunteggio } from "@/lib/engine";
import type { Giornata } from "@/lib/medie";

/** Il voto di ogni giorno rispetto a 50, la metà della scala. Si scorre col dito, col mouse o con le frecce. */
export function Andamento({ giorni }: { giorni: Giornata[] }) {
  const [scelto, setScelto] = useState(() => Math.max(0, giorni.findLastIndex((g) => g.voto !== null)));
  const s = giorni[scelto];
  const detto = (g: Giornata) =>
    g.voto === null ? `${nomeGiorno(g.giorno)}: nessun pasto` : `${nomeGiorno(g.giorno)}: ${g.voto}, ${giudizioPunteggio(g.voto).toLowerCase()}`;
  // Con 30 giorni si scrive una data ogni cinque: di più si toccano.
  const ogni = giorni.length > 10 ? 5 : 1;
  return (
    <div className="gruppo px-4 pt-3.5 pb-3">
      <p className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-6">
        <span className="font-semibold">{detto(s)}</span>
        {s.voto !== null && (
          <span className="text-[0.9375rem] text-testo-2">
            {s.pasti === 1 ? "1 pasto" : `${s.pasti} pasti`}, {num(s.kcal)} kcal
          </span>
        )}
      </p>
      <div className="mt-2 grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-1.5">
        <div className="relative h-44 text-[0.8125rem] text-testo-3" aria-hidden>
          <span className="absolute top-0 right-0 -translate-y-1/2">100</span>
          <span className="absolute top-1/2 right-0 -translate-y-1/2">50</span>
          <span className="absolute right-0 bottom-0 translate-y-1/2">0</span>
        </div>
        <div className="relative has-focus-visible:rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-testo">
          <div className="absolute inset-x-0 top-0 h-px bg-white/8" aria-hidden />
          <div className="absolute inset-x-0 top-44 h-px bg-white/8" aria-hidden />
          <div className="absolute inset-x-0 top-22 border-t border-dashed border-white/35" aria-hidden />
          <div className="grid" style={{ gridTemplateColumns: `repeat(${giorni.length}, minmax(0, 1fr))` }} aria-hidden>
            {giorni.map((g, i) => {
              const v = g.voto === null ? 0 : g.voto - 50;
              const conData = (giorni.length - 1 - i) % ogni === 0;
              return (
                <div key={g.giorno} className={`rounded-md transition-colors ${i === scelto ? "bg-white/10" : ""}`}>
                  <span className="relative block h-44">
                    {g.voto === null ? (
                      <span className="absolute top-1/2 left-1/2 size-1 -translate-1/2 rounded-full bg-[#5a5c62]" />
                    ) : (
                      <span
                        className="absolute left-1/2 w-[min(24px,64%)] -translate-x-1/2"
                        style={{
                          top: v >= 0 ? `${50 - v}%` : "50%",
                          height: `${Math.max(1.5, Math.abs(v))}%`,
                          background: colorePunteggio(g.voto),
                          borderRadius: v >= 0 ? "4px 4px 0 0" : "0 0 4px 4px",
                        }}
                      />
                    )}
                  </span>
                  <span className={`flex h-7 items-end justify-center text-[0.8125rem] whitespace-nowrap ${i === scelto ? "font-bold" : "text-testo-3"}`}>{conData ? Number(g.giorno.slice(8)) : ""}</span>
                </div>
              );
            })}
          </div>
          {/* Un cursore vero sopra al grafico: su telefono le colonne sono troppo strette per un tocco preciso. */}
          <input
            type="range"
            min={0}
            max={giorni.length - 1}
            step={1}
            value={scelto}
            onChange={(e) => setScelto(Number(e.target.value))}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const q = e.currentTarget.getBoundingClientRect();
              setScelto(Math.max(0, Math.min(giorni.length - 1, Math.floor(((e.clientX - q.left) / q.width) * giorni.length))));
            }}
            aria-label="Giorno del grafico"
            aria-valuetext={detto(s)}
            className="absolute inset-0 m-0 h-full! w-full cursor-default! opacity-0"
          />
        </div>
      </div>
    </div>
  );
}
