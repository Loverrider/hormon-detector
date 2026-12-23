"use client";

import { type FormEvent, useState } from "react";
import { leggiTesto } from "@/lib/foods";
import type { Momento, Nutrients } from "@/lib/nutrients";
import { Risultato } from "./risultato";

const ESEMPI: { nome: string; testo: string; momento: Momento }[] = [
  { nome: "Pizza e birra", testo: "pizza margherita, una birra", momento: "cena" },
  { nome: "Salmone e riso integrale", testo: "salmone 180 g, riso integrale 70 g, broccoli 200 g, un cucchiaio d'olio", momento: "cena" },
  { nome: "Carbonara", testo: "carbonara", momento: "pranzo" },
  { nome: "Cornetto e cappuccino", testo: "un cornetto, un cappuccino", momento: "colazione" },
  { nome: "Tre spritz e patatine", testo: "3 spritz, patatine in busta", momento: "notte" },
];

type Caso = { id: number; nome: string; momento: Momento; nutrienti: Nutrients; voci: string };

function leggi(testo: string, nome: string, momento: Momento, id: number): Caso | null {
  const r = leggiTesto(testo);
  if (!r) return null;
  return {
    id,
    nome,
    momento,
    nutrienti: r.nutrienti,
    voci: r.voci.map((v) => `${v.nome} ${Math.round(v.grammi)} g`).join(", "),
  };
}

/** Prova pubblica: gira tutta nel browser, con l'archivio di alimenti e senza account. */
export function Demo() {
  const [caso, setCaso] = useState(() => leggi(ESEMPI[0].testo, ESEMPI[0].nome, ESEMPI[0].momento, 0)!);
  const [testo, setTesto] = useState("");
  const [errore, setErrore] = useState(false);

  function prova(e: FormEvent) {
    e.preventDefault();
    const t = testo.trim();
    if (!t) return;
    const nuovo = leggi(t, t.charAt(0).toUpperCase() + t.slice(1), "cena", caso.id + 1);
    setErrore(!nuovo);
    if (nuovo) setCaso(nuovo);
  }

  return (
    <>
      <form onSubmit={prova} className="campo mt-7 flex max-w-xl items-center gap-2 rounded-full p-1.5">
        <label htmlFor="demo" className="sr-only">
          Scrivi un pasto
        </label>
        <input
          id="demo"
          value={testo}
          onChange={(e) => setTesto(e.target.value)}
          maxLength={300}
          autoComplete="off"
          enterKeyHint="go"
          placeholder="Lasagne e insalata"
          className="h-12 min-w-0 flex-1 rounded-full bg-transparent px-4 text-lg outline-none"
        />
        <button type="submit" className="btn btn-pieno">
          Analizza
        </button>
      </form>
      <p role="alert" className={errore ? "mt-3 max-w-xl" : "sr-only"}>
        {errore && "Non lo riconosco. Scrivi gli ingredienti: «pollo 150 g, riso 80 g»."}
      </p>
      <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {ESEMPI.map((x) => (
          <button
            key={x.nome}
            type="button"
            className="pillola"
            aria-pressed={caso.nome === x.nome}
            onClick={() => {
              setErrore(false);
              setTesto("");
              setCaso(leggi(x.testo, x.nome, x.momento, caso.id + 1)!);
            }}
          >
            {x.nome}
          </button>
        ))}
      </div>
      <div className="mt-14">
        <Risultato key={caso.id} titolo="h2" nome={caso.nome} meta={caso.voci} nutrienti={caso.nutrienti} momento={caso.momento} />
      </div>
    </>
  );
}
