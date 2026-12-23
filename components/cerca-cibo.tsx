"use client";

import { type FormEvent, useMemo, useState } from "react";
import { analizza, type HormoneResult } from "@/lib/engine";
import { CATEGORIE, type Food, leggiTesto, PER_NOME, somma, suggerisci } from "@/lib/foods";
import { nomeProdotto, type Prodotto } from "@/lib/pasto";
import { useProdotti } from "@/lib/usa-prodotti";
import { IconaCerca } from "./icone";
import { Voto } from "./punteggio";
import { RigaOrmone, Righe } from "./riga";

export type Scelta = { nome: string; dove: string; food: Pick<Food, "per100" | "porzione"> };

export const daArchivio = (nome: string): Scelta => {
  const food = PER_NOME.get(nome)!;
  return { nome, dove: food.regione ?? CATEGORIE[food.categoria], food };
};
const daProdotto = (p: Prodotto): Scelta => ({ nome: nomeProdotto(p), dove: "Confezionato", food: p });

function esamina({ nome, food }: Scelta): { punteggio: number; ormoni: HormoneResult[] } {
  const a = analizza(somma([{ food, grammi: food.porzione }]), "pranzo");
  // L'acqua non ha nutrienti da contare, ma il suo effetto è noto.
  if (nome === "Acqua") return { ...a, ormoni: [{ id: "adh", valore: 40, livello: "giu", cause: [] }] };
  return { ...a, ormoni: a.ormoni.filter((o) => o.livello !== "stabile" || Math.abs(o.valore) >= 12) };
}

/** Un cibo alla volta: quali ormoni alza e quali abbassa in una porzione. */
export function CercaCibo({ scelta, scegli }: { scelta: Scelta; scegli: (s: Scelta) => void }) {
  const [testo, setTesto] = useState("");
  const voce = useMemo(() => esamina(scelta), [scelta]);
  const cerca = testo.trim();
  const trovati = useMemo(() => {
    const nomi = suggerisci(cerca, 6).map((f) => f.nome);
    return [...new Set(nomi.length ? nomi : (leggiTesto(cerca)?.voci.map((v) => v.nome) ?? []))];
  }, [cerca]);
  const confezionati = useProdotti(cerca);

  function scrivi(t: string) {
    setTesto(t);
    const primo = suggerisci(t.trim(), 1)[0] as Food | undefined;
    if (primo) scegli(daArchivio(primo.nome));
  }
  function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Su telefono chiude la tastiera, che copre il risultato.
    e.currentTarget.querySelector("input")?.blur();
  }

  const gruppi = [
    { titolo: "Alza", righe: voce.ormoni.filter((o) => o.livello === "su") },
    { titolo: "Abbassa", righe: voce.ormoni.filter((o) => o.livello === "giu") },
  ];

  return (
    <div>
      <form onSubmit={invia} role="search" className="campo flex max-w-2xl items-center gap-3 rounded-full px-5 py-1">
        <IconaCerca className="size-5 shrink-0 text-testo-3" />
        <label htmlFor="cibo" className="sr-only">
          Cerca un cibo o un prodotto
        </label>
        <input
          id="cibo"
          value={testo}
          onChange={(e) => scrivi(e.target.value)}
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Bresaola, tiramisù, una marca"
          className="h-12 min-w-0 flex-1 bg-transparent text-lg outline-none"
        />
      </form>
      {cerca.length >= 2 && (
        <div className="fila mt-3" role="group" aria-label="Risultati">
          {trovati.map((n) => (
            <button key={n} type="button" className="pillola" aria-pressed={n === scelta.nome} onClick={() => scegli(daArchivio(n))}>
              {n}
            </button>
          ))}
          {confezionati.map((p) => (
            <button
              key={p.codice}
              type="button"
              className="pillola max-w-full"
              aria-pressed={nomeProdotto(p) === scelta.nome}
              onClick={() => scegli(daProdotto(p))}
            >
              <span className="truncate">{p.nome}</span>
              {p.marca && <span className="truncate opacity-65">{p.marca}</span>}
            </button>
          ))}
          {trovati.length + confezionati.length === 0 && <p className="text-testo-2">Non è in archivio.</p>}
        </div>
      )}

      <div id="scelto" className="piano mt-6 scroll-mt-6 px-5 pt-6 pb-4 sm:px-8 sm:pt-8 sm:pb-6">
        <div className="flex items-center gap-4" aria-live="polite">
          <Voto punteggio={voce.punteggio} className="size-14 text-xl" />
          <div className="min-w-0">
            <p className="text-2xl leading-tight font-bold font-stretch-[118%] tracking-tight [overflow-wrap:anywhere] sm:text-3xl">{scelta.nome}</p>
            <p className="mt-0.5 text-testo-2">
              {scelta.dove}, porzione da {scelta.food.porzione} g
            </p>
          </div>
        </div>
        {voce.ormoni.length === 0 ? (
          <p className="my-6 text-testo-2">Da solo muove poco.</p>
        ) : (
          <div className="mt-6 grid gap-x-14 gap-y-6 lg:grid-cols-2">
            {gruppi.map(({ titolo, righe }) => (
              <div key={titolo}>
                <h3 className="text-lg text-testo-2">{titolo}</h3>
                {righe.length === 0 && <p className="py-3">Nessun ormone.</p>}
                <Righe>
                  {[...righe]
                    .sort((a, b) => Math.abs(b.valore) - Math.abs(a.valore))
                    .map((o) => (
                      <RigaOrmone key={o.id} o={o} />
                    ))}
                </Righe>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
