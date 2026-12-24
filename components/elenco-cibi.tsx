"use client";

import { useMemo, useState } from "react";
import type { VoceElenco } from "@/lib/cibo";
import { RigaCibo } from "./riga-cibo";
import { Button } from "./ui/button";

const ORDINI = { alti: "Dal voto più alto", bassi: "Dal voto più basso", nome: "Dalla A alla Z" } as const;
type Ordine = keyof typeof ORDINI;
const PRIMI = 40;

/** Elenco di un gruppo, con un filtro per categoria e tre ordini. */
export function ElencoCibi({ voci, filtri, ordine: iniziale }: { voci: VoceElenco[]; filtri: { id: string; nome: string }[]; ordine: Ordine }) {
  const [filtro, setFiltro] = useState<string | null>(null);
  const [ordine, setOrdine] = useState<Ordine>(iniziale);
  const [tutti, setTutti] = useState(false);
  const lista = useMemo(
    () =>
      voci
        .filter((v) => !filtro || v.categoria === filtro)
        .sort((a, b) => (ordine === "nome" ? 0 : ordine === "alti" ? b.voto - a.voto : a.voto - b.voto) || a.nome.localeCompare(b.nome, "it")),
    [voci, filtro, ordine],
  );
  const vista = tutti ? lista : lista.slice(0, PRIMI);
  return (
    <div className="grid grid-cols-1 gap-4">
      {filtri.length > 1 && (
        <div className="fila" role="group" aria-label="Categoria">
          {[{ id: null, nome: "Tutti" }, ...filtri].map((f) => (
            <button key={f.nome} type="button" className="pillola" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
              {f.nome}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between gap-4">
        <p role="status" className="text-testo-2">
          {lista.length === 1 ? "1 cibo" : `${lista.length} cibi`}
        </p>
        <select aria-label="Ordine" value={ordine} onChange={(e) => setOrdine(e.target.value as Ordine)} className="campo w-auto pr-2 font-semibold">
          {(Object.keys(ORDINI) as Ordine[]).map((o) => (
            <option key={o} value={o}>
              {ORDINI[o]}
            </option>
          ))}
        </select>
      </div>
      <ul className="gruppo">
        {vista.map((v) => (
          <RigaCibo key={v.id} {...v} />
        ))}
      </ul>
      {vista.length < lista.length && (
        <Button stile="piano" onClick={() => setTutti(true)}>
          Mostra gli altri {lista.length - vista.length}
        </Button>
      )}
    </div>
  );
}
