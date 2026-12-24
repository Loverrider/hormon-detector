"use client";

import { type CSSProperties, useId } from "react";
import { num } from "@/lib/colore";
import type { Suggerimento } from "@/lib/engine";
import { type Nutrients, sanitize } from "@/lib/nutrients";
import { IconaFreccia } from "./icone";
import { Voto } from "./punteggio";
import { GroupedList } from "./ui/grouped-list";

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

/** "E se avessi...": prova una modifica e vedi il voto, senza toccare il pasto salvato. */
export function Cambia({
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
  const id = useId();
  const prova = n !== originale;
  return (
    <GroupedList
      titolo="Cosa cambiare"
      come="div"
      nota={prova ? "È una prova: nel diario resta il pasto che hai mangiato." : undefined}
      accanto={
        prova && (
          <button type="button" className="rimando -my-2" onClick={() => setN(originale)}>
            Annulla la prova
          </button>
        )
      }
    >
      {prova && (
        <p className="flex min-h-14 items-center justify-between gap-4 border-b border-filo px-4 py-2" aria-live="polite">
          <span className="font-semibold">Con questa prova</span>
          <span className="flex items-center gap-2 text-testo-2">
            {prima} <span aria-hidden>→</span>
            <span className="sr-only">diventa</span> <Voto punteggio={dopo} />
          </span>
        </p>
      )}
      {sugg.length === 0 ? (
        <p className="px-4 py-3.5 text-testo-2">Niente di importante: questo pasto va bene così.</p>
      ) : (
        <ul className="[&>li+li]:border-t [&>li+li]:border-filo">
          {sugg.map((s) => {
            const attivo = n === s.dopo;
            return (
              <li key={s.id}>
                <button type="button" aria-pressed={attivo} onClick={() => setN(attivo ? originale : s.dopo)} className="riga group">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{s.titolo}</span>
                    <span className="block text-[0.9375rem] text-testo-2">{s.dettaglio}</span>
                  </span>
                  <span className="grid h-9 min-w-12 shrink-0 place-items-center rounded-[10px] bg-white/7 px-2 font-bold font-stretch-[112%] transition-colors group-aria-pressed:bg-testo group-aria-pressed:text-nero">
                    +{s.delta}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <details className="border-t border-filo">
        <summary className="riga font-semibold">
          <span className="flex-1">Prova altre quantità</span>
          <IconaFreccia className="freccia -mr-1 size-4" />
        </summary>
        <div className="grid gap-x-10 gap-y-2 px-4 pt-1 pb-4 sm:grid-cols-2">
          {/* L'alcol si può solo togliere: se nel pasto non c'è, il cursore non compare. */}
          {CURSORI.filter((c) => c.key !== "alcohol" || originale.alcohol >= 1).map(({ key, nome, unit, max, step }) => {
            const tetto = Math.max(max, Math.ceil(originale[key]));
            const v = n[key];
            return (
              <div key={key}>
                <div className="flex justify-between gap-4">
                  <label htmlFor={`${id}-${key}`}>{nome}</label>
                  <span className="font-semibold" aria-hidden>
                    {num(v, step < 1 ? 1 : 0)} {unit}
                  </span>
                </div>
                <input
                  id={`${id}-${key}`}
                  type="range"
                  min={0}
                  max={tetto}
                  step={step}
                  value={v}
                  onChange={(e) => setN(modifica(n, key, Number(e.target.value)))}
                  aria-valuetext={`${num(v, 1)} ${unit}`}
                  style={{ "--pieno": `${(v / tetto) * 100}%` } as CSSProperties}
                />
              </div>
            );
          })}
        </div>
      </details>
    </GroupedList>
  );
}
