"use client";

import { useMemo, useState } from "react";
import { ancoreDi, passo } from "@/lib/ancore";
import { quantita } from "@/lib/cibo";
import { num } from "@/lib/colore";
import type { Riga } from "@/lib/piatto";
import { IconaCestino, IconaMeno, IconaPiu } from "./icone";
import { BottomSheet } from "./ui/bottom-sheet";
import { Button } from "./ui/button";
import { InputField } from "./ui/input-field";
import { PortionAnchorSelector } from "./ui/portion-anchor-selector";

const MASSIMO = 3000;
const leggi = (t: string) => Number(t.replace(",", "."));

/** Un alimento nel piatto: più e meno a un tocco, porzione e grammi nel foglio. */
export function RigaPiatto({ r, grammi: esatti, cambia }: { r: Riga; grammi: boolean; cambia: (r: Riga | null) => void }) {
  const [aperto, setAperto] = useState(false);
  const [scritti, setScritti] = useState<string | null>(null);
  const p = passo(r);
  const ultimo = r.grammi - p < Math.min(p, 5) * 0.5;
  const metti = (g: number, ancora?: string) => cambia({ ...r, grammi: Math.min(MASSIMO, Math.round(g * 10) / 10), ancora });
  const scrivi = (t: string) => {
    const pulito = t.replace(/[^\d.,]/g, "");
    setScritti(pulito);
    if (leggi(pulito) > 0 && leggi(pulito) <= MASSIMO) metti(leggi(pulito));
  };
  const misura = r.ancora ? `${r.ancora}, ${num(r.grammi, 1)} g` : quantita(r, r.grammi);
  return (
    <li className="flex items-center gap-2 pr-3">
      <button type="button" className="riga min-w-0 flex-1 pr-1" onClick={() => setAperto(true)} aria-haspopup="dialog">
        <span className="min-w-0">
          <span className="block font-semibold [overflow-wrap:anywhere]">{r.nome}</span>
          <span className="block text-[0.9375rem] text-testo-2">
            {misura}
            {!r.id && ", stima AI"}
          </span>
        </span>
      </button>
      {esatti ? (
        <>
          <label className="flex items-center gap-1.5">
            <span className="sr-only">Grammi di {r.nome}</span>
            <input
              inputMode="decimal"
              autoComplete="off"
              className="campo min-h-11 w-[4.75rem] px-2.5 text-right"
              value={scritti ?? num(r.grammi, 1)}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={() => setScritti(null)}
              onChange={(e) => scrivi(e.target.value)}
            />
            <span className="text-testo-3">g</span>
          </label>
          <button type="button" className="tasto" aria-label={`Togli ${r.nome}`} onClick={() => cambia(null)}>
            <IconaCestino />
          </button>
        </>
      ) : (
        <>
          <button type="button" className="tasto" aria-label={ultimo ? `Togli ${r.nome}` : `Meno ${r.nome}`} onClick={() => (ultimo ? cambia(null) : metti(r.grammi - p))}>
            {ultimo ? <IconaCestino /> : <IconaMeno />}
          </button>
          <button type="button" className="tasto" aria-label={`Più ${r.nome}`} onClick={() => metti(r.grammi + p)} disabled={r.grammi + p > MASSIMO}>
            <IconaPiu />
          </button>
        </>
      )}
      <BottomSheet aperto={aperto} chiudi={() => setAperto(false)} titolo={r.nome} azione={<Button onClick={() => setAperto(false)}>Fatto</Button>}>
        <div className="grid gap-5">
          <Porzione r={r} metti={metti} />
          <InputField
            etichetta="Grammi esatti"
            inputMode="decimal"
            autoComplete="off"
            value={scritti ?? num(r.grammi, 1)}
            onFocus={(e) => e.currentTarget.select()}
            onBlur={() => setScritti(null)}
            onChange={(e) => scrivi(e.target.value)}
            errore={scritti !== null && !(leggi(scritti) > 0 && leggi(scritti) <= MASSIMO) ? "Scrivi un numero fra 1 e 3000." : undefined}
          />
          <Button
            stile="critico"
            onClick={() => {
              setAperto(false);
              cambia(null);
            }}
          >
            Togli dal piatto
          </Button>
        </div>
      </BottomSheet>
    </li>
  );
}

/** Le tre porzioni da riconoscere a occhio per quell'alimento. */
export function Porzione({ r, titolo = "Porzione", metti }: { r: Riga; titolo?: string; metti: (g: number, ancora: string) => void }) {
  const ancore = useMemo(() => ancoreDi(r), [r]);
  const scelta = ancore.findIndex((a) => a.grammi === r.grammi);
  return (
    <PortionAnchorSelector
      titolo={titolo}
      opzioni={ancore.map((a) => ({ ...a, quanto: `~${num(a.grammi, 1)} g` }))}
      scelta={scelta < 0 ? null : scelta}
      scegli={(i) => metti(ancore[i].grammi, ancore[i].misura)}
    />
  );
}
