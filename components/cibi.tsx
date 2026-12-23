"use client";

import { useMemo, useState } from "react";
import type { Classifica } from "@/lib/classifica";
import { analizza } from "@/lib/engine";
import { type Categoria, CATEGORIE, FOODS, somma } from "@/lib/foods";
import { CercaCibo, daArchivio, type Scelta } from "./cerca-cibo";
import { GuidaOrmoni } from "./guida-ormoni";
import { Voto } from "./punteggio";

const REGIONI = [...new Set(FOODS.flatMap((f) => (f.regione ? [f.regione] : [])))].sort((a, b) => a.localeCompare(b, "it"));

/** Quante voci si vedono subito: su telefono un elenco intero sono dodici schermate. */
const PRIMI = 24;

function Archivio({ scegliCibo }: { scegliCibo: (nome: string) => void }) {
  const [filtro, setFiltro] = useState("primi"); // una categoria, oppure "r:" e la regione
  const [tutti, setTutti] = useState(false);
  const lista = useMemo(
    () =>
      FOODS.filter((f) => (filtro.startsWith("r:") ? f.regione === filtro.slice(2) : f.categoria === filtro))
        .map((f) => ({ f, voto: analizza(somma([{ food: f, grammi: f.porzione }]), "pranzo").punteggio }))
        .sort((a, b) => b.voto - a.voto || a.f.nome.localeCompare(b.f.nome, "it")),
    [filtro],
  );
  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <label htmlFor="filtro" className="sr-only">
          Categoria o regione
        </label>
        <select id="filtro" value={filtro} onChange={(e) => {
            setFiltro(e.target.value);
            setTutti(false);
          }} className="campo w-full max-w-sm">
          <optgroup label="Categoria">
            {(Object.keys(CATEGORIE) as Categoria[]).map((c) => (
              <option key={c} value={c}>
                {CATEGORIE[c]}
              </option>
            ))}
          </optgroup>
          <optgroup label="Piatti per regione">
            {REGIONI.map((r) => (
              <option key={r} value={`r:${r}`}>
                {r}
              </option>
            ))}
          </optgroup>
        </select>
        <p className="text-testo-2" role="status">
          {lista.length === 1 ? "1 voce" : `${lista.length} voci`}, dal voto più alto
        </p>
      </div>
      <ul className="mt-5 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {(tutti ? lista : lista.slice(0, PRIMI)).map(({ f, voto }) => (
          <li key={f.nome} className="border-b border-filo">
            <button type="button" onClick={() => scegliCibo(f.nome)} className="group flex w-full items-center gap-3.5 py-2.5 text-left">
              <Voto punteggio={voto} className="size-10 text-base" />
              <span className="min-w-0 leading-snug">
                <span className="block font-semibold underline-offset-4 group-hover:underline">{f.nome}</span>
                <span className="block text-testo-2">
                  {f.porzione} g{f.regione && !filtro.startsWith("r:") ? `, ${f.regione}` : ""}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!tutti && lista.length > PRIMI && (
        <button type="button" className="btn btn-piano mt-6" onClick={() => setTutti(true)}>
          Mostra tutte le {lista.length} voci
        </button>
      )}
    </div>
  );
}

export function Cibi({ classifica }: { classifica: Classifica }) {
  const [scelta, setScelta] = useState<Scelta>(() => daArchivio("Pizza margherita"));
  const scegliCibo = (nome: string) => {
    setScelta(daArchivio(nome));
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("scelto")?.scrollIntoView({ behavior: fermo ? "auto" : "smooth" });
  };
  return (
    <div className="grid grid-cols-1 gap-20">
      <CercaCibo scelta={scelta} scegli={setScelta} />
      <section>
        <h2 className="mb-6 text-3xl sm:text-4xl">Scegli un ormone, vedi i cibi</h2>
        <GuidaOrmoni classifica={classifica} scegliCibo={scegliCibo} />
      </section>
      <section>
        <h2 className="mb-6 text-3xl sm:text-4xl">Sfoglia {FOODS.length} cibi e piatti</h2>
        <Archivio scegliCibo={scegliCibo} />
      </section>
    </div>
  );
}
