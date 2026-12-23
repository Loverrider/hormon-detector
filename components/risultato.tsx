"use client";

import { type ReactNode, useMemo, useState } from "react";
import { colore, daPunteggio } from "@/lib/colore";
import { HORMONES } from "@/lib/content";
import { analizza, giudizioPunteggio, type HormoneResult, linea, type Sesso, suggerimenti } from "@/lib/engine";
import type { Momento, Nutrients } from "@/lib/nutrients";
import { useLuce } from "./ambiente";
import { ListaOrmoni } from "./barre";
import { Goccia } from "./goccia";
import { Linea } from "./linea";
import { Look } from "./look";
import { Migliora } from "./migliora";
import { Nutrienti } from "./nutrienti";

const elenco = (l: HormoneResult[]) =>
  l
    .map((o) => HORMONES[o.id].nome.replace(/ \(.*\)/, "").toLowerCase().replace("igf-1", "IGF-1"))
    .join(", ")
    .replace(/, ([^,]*)$/, " e $1");

function Sintesi({ ormoni }: { ormoni: HormoneResult[] }) {
  const ord = [...ormoni].sort((a, b) => Math.abs(b.valore) - Math.abs(a.valore));
  const pro = ord.filter((o) => o.valore >= 12).slice(0, 3);
  const contro = ord.filter((o) => o.valore <= -12).slice(0, 3);
  const riga = (nome: string, l: HormoneResult[], v: number) =>
    l.length > 0 && (
      <p className="flex gap-3">
        <span className="mt-[0.5em] size-2.5 shrink-0 rounded-full" style={{ background: colore(v) }} aria-hidden />
        <span>
          <span className="font-semibold">{nome}:</span> <span className="text-testo-2">{elenco(l)}</span>
        </span>
      </p>
    );
  if (!pro.length && !contro.length) return <p className="text-testo-2">Quasi nessun ormone si muove con questo pasto.</p>;
  return (
    <div className="grid gap-1.5">
      {riga("Lavora contro di te", contro, -100)}
      {riga("Lavora per te", pro, 100)}
    </div>
  );
}

function Sezione({ titolo, sotto, children }: { titolo: string; sotto?: string; children: ReactNode }) {
  return (
    <section className="vetro p-5 sm:p-8 lg:p-10">
      <h2 className="text-2xl sm:text-3xl">{titolo}</h2>
      {sotto && <p className="mt-2 max-w-2xl text-testo-2">{sotto}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function Risultato({
  nome,
  meta,
  immagine,
  nutrienti,
  momento,
  sesso = "n",
  obiettivi = [],
  titolo = "h1",
  extra,
}: {
  nome: string;
  meta?: ReactNode;
  immagine?: string | null;
  nutrienti: Nutrients;
  momento: Momento;
  sesso?: Sesso;
  obiettivi?: string[];
  titolo?: "h1" | "h2";
  extra?: ReactNode;
}) {
  const [n, setN] = useState(nutrienti);
  const simula = n !== nutrienti;
  const vero = useMemo(() => analizza(nutrienti, momento, sesso, obiettivi), [nutrienti, momento, sesso, obiettivi]);
  const a = useMemo(
    () => (simula ? analizza(n, momento, sesso, obiettivi) : vero),
    [simula, n, vero, momento, sesso, obiettivi],
  );
  const sugg = useMemo(() => suggerimenti(nutrienti, momento, sesso, obiettivi), [nutrienti, momento, sesso, obiettivi]);
  useLuce(daPunteggio(a.punteggio));
  const Titolo = titolo;

  return (
    <div className="grid gap-5 sm:gap-6">
      <section className="entra grid items-center gap-x-10 gap-y-7 py-4 sm:grid-cols-[auto_1fr] sm:py-8">
        <Goccia punteggio={a.punteggio} className="@container mx-auto w-52 sm:w-60" />
        <div>
          <div className="flex items-start gap-4">
            {immagine && (
              // eslint-disable-next-line @next/next/no-img-element -- miniatura salvata come data URL
              <img src={immagine} alt="" className="size-20 shrink-0 rounded-2xl object-cover" />
            )}
            <div className="min-w-0">
              {meta && <p className="text-testo-3">{meta}</p>}
              <Titolo className="text-3xl [overflow-wrap:anywhere] sm:text-4xl">{nome}</Titolo>
            </div>
          </div>
          <p className="largo mt-4 text-xl" aria-live="polite">
            {giudizioPunteggio(a.punteggio)}
          </p>
          <div className="mt-4">
            <Sintesi ormoni={a.ormoni} />
          </div>
        </div>
      </section>

      <Sezione titolo="Cosa fa ai tuoi ormoni" sotto="Apri un ormone per vedere perché si muove e cosa comporta.">
        <div className="mb-1 grid text-sm text-testo-3 sm:grid-cols-[18.5rem_1fr_8.5rem_1rem] sm:gap-x-4" aria-hidden>
          <div className="flex justify-between sm:col-start-2">
            <span>Negativo</span>
            <span>Positivo</span>
          </div>
        </div>
        <ListaOrmoni ormoni={a.ormoni} />
      </Sezione>

      <Sezione titolo="Cosa cambia sul tuo aspetto" sotto="L’effetto di quegli ormoni, zona per zona. Tocca il volto o la lista.">
        <Look aree={a.aree} />
      </Sezione>

      <Sezione titolo="Le prossime ore">
        <Linea fasi={linea(n, a, momento)} />
      </Sezione>

      <Sezione titolo="Come migliorarlo">
        <Migliora originale={nutrienti} n={n} setN={setN} sugg={sugg} prima={vero.punteggio} dopo={a.punteggio} />
      </Sezione>

      <Sezione titolo="Dentro il pasto">
        <Nutrienti n={n} />
      </Sezione>

      {extra}

      <p className="max-w-3xl px-1 text-sm text-testo-3">
        Sono stime calcolate da nutrienti e studi pubblicati, non misure dei tuoi ormoni, e non sostituiscono un medico.
        Un pasto da solo non cambia il tuo aspetto: conta quello che fai quasi sempre.
      </p>

      {simula && (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-4 sm:top-24">
          <div className="vetro vetro-vivo entra pointer-events-auto flex items-center gap-4 rounded-full py-1.5 pr-1.5 pl-5">
            <p>
              <span className="text-testo-2">Simulazione</span>{" "}
              <span className="font-semibold tabular-nums">
                {vero.punteggio} → {a.punteggio}
              </span>
            </p>
            <button type="button" className="pillola" onClick={() => setN(nutrienti)}>
              Annulla
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
