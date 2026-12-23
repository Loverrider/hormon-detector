"use client";

import type { ReactNode } from "react";
import { num } from "@/lib/colore";
import type { Suggerimento } from "@/lib/engine";
import { type Nutrients, sanitize } from "@/lib/nutrients";
import { IconaFreccia } from "./icone";

const CURSORI = [
  { key: "salt", nome: "Sale", unit: "g", max: 10, step: 0.1 },
  { key: "freeSugar", nome: "Zuccheri aggiunti", unit: "g", max: 80, step: 1 },
  { key: "protein", nome: "Proteine", unit: "g", max: 80, step: 1 },
  { key: "fiber", nome: "Fibre", unit: "g", max: 25, step: 0.5 },
  { key: "alcohol", nome: "Alcol", unit: "g", max: 60, step: 1 },
] as const;

type Chiave = (typeof CURSORI)[number]["key"];

/** Cambia un nutriente tenendo coerenti calorie, zuccheri e carboidrati. */
function modifica(n: Nutrients, key: Chiave, v: number): Nutrients {
  const d = v - n[key];
  const out = { ...n, [key]: v };
  if (key === "freeSugar") {
    out.sugar += d;
    out.carbs += d;
    if (n.carbs === 0) out.gi = 65;
  }
  const kcal = { salt: 0, freeSugar: 4, protein: 4, fiber: 0, alcohol: 7 }[key];
  out.kcal = Math.max(0, out.kcal + d * kcal);
  return sanitize(out);
}

export function Cambia({
  originale,
  n,
  setN,
  sugg,
  prima,
  dopo,
  children,
}: {
  originale: Nutrients;
  n: Nutrients;
  setN: (n: Nutrients) => void;
  sugg: Suggerimento[];
  prima: number;
  dopo: number;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-3xl">Cosa cambiare</h2>
        {n !== originale && (
          <p className="text-xl font-bold tabular-nums" role="status">
            {prima} <span className="text-testo-3">→</span> {dopo}
          </p>
        )}
      </div>
      {sugg.length === 0 && <p className="text-testo-2">Niente di importante, va bene così.</p>}
      <ul className="divide-y divide-filo">
        {sugg.map((s) => {
          const attivo = n === s.dopo;
          return (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={attivo}
                onClick={() => setN(attivo ? originale : s.dopo)}
                className="group grid w-full grid-cols-[1fr_auto] items-center gap-4 rounded-xl py-3 text-left"
              >
                <span>
                  <span className="block leading-snug font-semibold">{s.titolo}</span>
                  <span className="block leading-snug text-testo-2">{s.dettaglio}</span>
                </span>
                <span className="grid min-w-14 place-items-center rounded-full bg-piano-2 px-3 py-1.5 font-bold tabular-nums transition-colors group-hover:bg-[#2e2e33] group-aria-pressed:bg-testo group-aria-pressed:text-nero">
                  +{s.delta}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <details className="mt-2 border-t border-filo">
        <summary className="flex min-h-14 items-center justify-between gap-4 font-semibold">
          Regola le quantità
          <IconaFreccia className="freccia size-5" />
        </summary>
        <div className="grid gap-x-12 pb-4 sm:grid-cols-2">
          {CURSORI.map(({ key, nome, unit, max, step }) => {
            const tetto = Math.max(max, Math.ceil(originale[key]));
            const v = n[key];
            return (
              <label key={key} className="block pt-2">
                <span className="flex justify-between gap-4">
                  <span>{nome}</span>
                  <span className="font-semibold tabular-nums">
                    {num(v, step < 1 ? 1 : 0)} {unit}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={tetto}
                  step={step}
                  value={v}
                  onChange={(e) => setN(modifica(n, key, Number(e.target.value)))}
                  aria-valuetext={`${num(v, 1)} ${unit}`}
                  style={{ "--pieno": `${(v / tetto) * 100}%` } as React.CSSProperties}
                />
              </label>
            );
          })}
        </div>
      </details>
      {children}
    </section>
  );
}
