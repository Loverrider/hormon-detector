"use client";

import Link from "next/link";
import { type ReactNode, useMemo, useState } from "react";
import { AREA_ORDER, AREAS, type Cibo, HORMONES, testoArea, testoOrmone } from "@/lib/content";
import { analizza, type AreaResult, type HormoneResult, type Sesso, suggerimenti } from "@/lib/engine";
import type { Momento, Nutrients } from "@/lib/nutrients";
import { Cambia } from "./cambia";
import { IconaFreccia } from "./icone";
import { Nutrienti } from "./nutrienti";
import { Punteggio } from "./punteggio";
import { Cause, Riga, Righe } from "./riga";

const elenco = (cibi: Cibo[]) => cibi.map((c, i) => (i ? c.nome.toLowerCase() : c.nome)).join(", ");

function RigaOrmone({ o }: { o: HormoneResult }) {
  const h = HORMONES[o.id];
  return (
    <Riga forma={o.livello} valore={o.valore} nome={h.nome} testo={testoOrmone(o)}>
      <Cause cause={o.cause} />
      <dl className="mt-4 grid gap-3">
        {[h.su, h.giu].map((x) => (
          <div key={x.titolo}>
            <dt className="font-semibold">{x.titolo}</dt>
            <dd className="text-testo-2">{elenco(x.cibi)}</dd>
          </div>
        ))}
      </dl>
      <Link href={`/ormoni#${o.id}`} className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4">
        Scheda completa
      </Link>
    </Riga>
  );
}

function Ormoni({ ormoni }: { ormoni: HormoneResult[] }) {
  const contro = ormoni.filter((o) => o.valore <= -12).sort((a, b) => a.valore - b.valore);
  const favore = ormoni.filter((o) => o.valore >= 12).sort((a, b) => b.valore - a.valore);
  const fermi = ormoni.filter((o) => Math.abs(o.valore) < 12);
  return (
    <section>
      <h2 className="text-3xl">Ormoni</h2>
      {[
        { titolo: "Contro di te", righe: contro },
        { titolo: "A tuo favore", righe: favore },
      ].map(
        ({ titolo, righe }) =>
          righe.length > 0 && (
            <div key={titolo} className="mt-6">
              <h3 className="mb-1 text-lg text-testo-2">{titolo}</h3>
              <Righe>
                {righe.map((o) => (
                  <RigaOrmone key={o.id} o={o} />
                ))}
              </Righe>
            </div>
          ),
      )}
      {fermi.length > 0 && (
        <p className="mt-5 text-testo-2">Quasi fermi: {fermi.map((o) => HORMONES[o.id].nome).join(", ")}.</p>
      )}
    </section>
  );
}

function Aspetto({ aree }: { aree: AreaResult[] }) {
  return (
    <section>
      <h2 className="mb-3 text-3xl">Aspetto</h2>
      <Righe>
        {AREA_ORDER.map((id) => {
          const a = aree.find((x) => x.id === id)!;
          const forma = a.valore >= 12 ? "piu" : a.valore <= -12 ? "meno" : "stabile";
          return (
            <Riga key={id} forma={forma} valore={a.valore} nome={AREAS[id].nome} testo={testoArea(id, a.valore)} destra={AREAS[id].tempi}>
              <Cause cause={a.cause} />
            </Riga>
          );
        })}
      </Righe>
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
  titolo: Titolo = "h1",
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

  return (
    <div className="grid grid-cols-1 gap-x-20 gap-y-14 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <header className="entra lg:sticky lg:top-12 lg:self-start">
        <div className="flex items-start gap-4">
          {immagine && (
            // eslint-disable-next-line @next/next/no-img-element -- miniatura salvata come data URL
            <img src={immagine} alt="" className="size-20 shrink-0 rounded-2xl object-cover" />
          )}
          <div className="min-w-0">
            <Titolo className="text-3xl [overflow-wrap:anywhere] sm:text-4xl">{nome}</Titolo>
            {meta && <p className="mt-2 text-testo-2">{meta}</p>}
          </div>
        </div>
        <div className="mt-8">
          <Punteggio punteggio={a.punteggio} />
        </div>
        {simula && (
          <p className="mt-5 flex items-center justify-between gap-4">
            <span>Simulazione, il pasto vero fa {vero.punteggio}</span>
            <button type="button" className="pillola" onClick={() => setN(nutrienti)}>
              Annulla
            </button>
          </p>
        )}
      </header>

      <div className="grid min-w-0 grid-cols-1 gap-14">
        <Ormoni ormoni={a.ormoni} />
        <Aspetto aree={a.aree} />
        <Cambia originale={nutrienti} n={n} setN={setN} sugg={sugg} prima={vero.punteggio} dopo={a.punteggio}>
          <details className="border-y border-filo">
            <summary className="flex min-h-14 items-center justify-between gap-4 font-semibold">
              Valori del pasto
              <IconaFreccia className="freccia size-5" />
            </summary>
            <Nutrienti n={n} />
          </details>
        </Cambia>
        {extra}
        <p className="text-[0.9375rem] text-testo-3">
          Stime da studi pubblicati, non misure né consigli medici. Un pasto solo non cambia il tuo aspetto.
        </p>
      </div>
    </div>
  );
}
