"use client";

import { type FormEvent, useMemo, useState } from "react";
import { HORMONES, testoOrmone } from "@/lib/content";
import { analizza, type HormoneResult } from "@/lib/engine";
import { FOODS, leggiTesto, somma } from "@/lib/foods";
import { IconaCerca } from "./icone";
import { Riga, Righe } from "./riga";

const piatto = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

type Voce = { nome: string; grammi: number; ormoni: HormoneResult[] };

function esamina(nome: string): Voce | null {
  const food = FOODS.find((f) => f.nome === nome);
  if (!food) return null;
  // L'acqua non ha nutrienti da contare, ma il suo effetto è noto.
  const ormoni: HormoneResult[] =
    nome === "Acqua"
      ? [{ id: "adh", valore: 40, livello: "giu", cause: [] }]
      : analizza(somma([{ food, grammi: food.porzione }]), "pranzo").ormoni.filter(
          (o) => o.livello !== "stabile" || Math.abs(o.valore) >= 12,
        );
  return { nome, grammi: food.porzione, ormoni };
}

function cerca(testo: string): string[] {
  const q = piatto(testo.trim());
  if (q.length < 2) return [];
  const nomi = FOODS.map((f) => ({ nome: f.nome, p: [f.nome, ...f.alias].map(piatto) }));
  const inizia = nomi.filter(({ p }) => p.some((x) => x.startsWith(q)));
  const contiene = nomi.filter(({ p }) => p.some((x) => !x.startsWith(q) && x.includes(q)));
  const letto = leggiTesto(testo)?.voci.map((v) => v.nome) ?? [];
  return [...new Set([...inizia, ...contiene].map((x) => x.nome).concat(letto))].slice(0, 6);
}

/** Un cibo alla volta: quali ormoni alza e quali abbassa in una porzione. */
export function CercaCibo() {
  const [testo, setTesto] = useState("");
  const [nome, setNome] = useState("Pizza margherita");
  const voce = useMemo(() => esamina(nome)!, [nome]);
  const trovati = useMemo(() => cerca(testo), [testo]);

  // Il risultato segue quello che scrivi; i suggerimenti servono solo a cambiarlo.
  function scrivi(t: string) {
    setTesto(t);
    const primo = cerca(t)[0];
    if (primo) setNome(primo);
  }
  function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Su telefono chiude la tastiera, che copre il risultato.
    e.currentTarget.querySelector("input")?.blur();
  }

  const gruppi = [
    { titolo: "Alza", righe: voce.ormoni.filter((o) => o.livello === "su") },
    { titolo: "Abbassa", righe: voce.ormoni.filter((o) => o.livello === "giu") },
  ].filter((g) => g.righe.length > 0);

  return (
    <div>
      <form onSubmit={invia} className="campo flex max-w-xl items-center gap-3 rounded-full px-5">
        <IconaCerca className="size-5 shrink-0 text-testo-3" />
        <label htmlFor="cibo" className="sr-only">
          Cerca un cibo
        </label>
        <input
          id="cibo"
          value={testo}
          onChange={(e) => scrivi(e.target.value)}
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Cerca un cibo"
          className="h-12 min-w-0 flex-1 bg-transparent text-lg outline-none"
        />
      </form>
      <div role="status">
        {testo.trim().length >= 2 && trovati.length !== 1 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {trovati.map((n) => (
              <button key={n} type="button" className="pillola" aria-pressed={n === nome} onClick={() => setNome(n)}>
                {n}
              </button>
            ))}
            {trovati.length === 0 && <p className="text-testo-2">Non è in archivio.</p>}
          </div>
        )}
      </div>

      <div className="mt-8">
        <p aria-live="polite" className="text-2xl font-bold tracking-tight">
          {voce.nome} <span className="text-lg font-normal tracking-normal text-testo-2">{voce.grammi} g</span>
        </p>
        {gruppi.length === 0 ? (
          <p className="mt-2 text-testo-2">Da solo muove poco.</p>
        ) : (
          <div className="mt-4 grid gap-x-16 gap-y-6 sm:grid-cols-2">
            {gruppi.map(({ titolo, righe }) => (
              <div key={titolo}>
                <h3 className="text-lg text-testo-2">{titolo}</h3>
                <Righe>
                  {[...righe]
                    .sort((a, b) => Math.abs(b.valore) - Math.abs(a.valore))
                    .map((o) => (
                      <Riga key={o.id} forma={o.livello} valore={o.valore} nome={HORMONES[o.id].nome} testo={testoOrmone(o)} />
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
