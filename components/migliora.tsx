"use client";

import { num } from "@/lib/colore";
import { AREAS } from "@/lib/content";
import type { Suggerimento } from "@/lib/engine";
import { type Nutrients, sanitize } from "@/lib/nutrients";
import { Goccia } from "./goccia";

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

export function Migliora({
  originale,
  n,
  setN,
  sugg,
  prima,
  dopo,
}: {
  originale: Nutrients;
  n: Nutrients;
  setN: (n: Nutrients) => void;
  sugg: Suggerimento[];
  prima: number;
  dopo: number;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
      <div>
        <h3 className="text-xl">Modifiche che contano</h3>
        {sugg.length === 0 ? (
          <p className="mt-3 text-testo-2">
            Non trovo modifiche che spostino davvero il punteggio. Questo pasto va bene così com’è.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-white/[0.07]">
            {sugg.map((s) => {
              const attivo = n === s.dopo;
              return (
                <li key={s.id} className="grid grid-cols-[1fr_auto] items-center gap-4 py-4">
                  <div>
                    <p className="font-semibold">
                      {s.titolo} <span className="whitespace-nowrap">+{s.delta} punti</span>
                    </p>
                    <p className="mt-0.5 text-testo-2">{s.dettaglio}</p>
                    <p className="mt-0.5 text-sm text-testo-3">Aiuta soprattutto: {AREAS[s.area].nome.toLowerCase()}</p>
                  </div>
                  <button
                    type="button"
                    className="pillola"
                    aria-pressed={attivo}
                    onClick={() => setN(attivo ? originale : s.dopo)}
                  >
                    {attivo ? "Applicata" : "Prova"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="incavo p-5 sm:p-7">
        <div className="flex items-center justify-between gap-6">
          <div>
            <h3 className="text-xl">Simulatore</h3>
            <p className="mt-2 text-testo-2">Muovi le quantità: tutta la pagina si aggiorna.</p>
          </div>
          <Goccia punteggio={dopo} className="@container w-24 shrink-0 sm:w-28" />
        </div>
        <div className="mt-4 grid gap-1">
          {CURSORI.map(({ key, nome, unit, max, step }) => {
            const tetto = Math.max(max, Math.ceil(originale[key]));
            const v = n[key];
            return (
              <label key={key} className="block pt-2">
                <span className="flex justify-between gap-4">
                  <span>{nome}</span>
                  <span className="tabular-nums">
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
        <div className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-3">
          <p className="text-testo-2" aria-live="polite">
            {n === originale ? `Il pasto vero: ${prima} punti` : `Da ${prima} a ${dopo} punti`}
          </p>
          {n !== originale && (
            <button type="button" className="pillola" onClick={() => setN(originale)}>
              Torna al pasto vero
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
