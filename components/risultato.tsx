"use client";

import Link from "next/link";
import { type ReactNode, useMemo, useState } from "react";
import { colore } from "@/lib/colore";
import { AREAS, type Cibo, HORMONES, testoArea } from "@/lib/content";
import { type Analisi, analizza, type AreaId, type AreaResult, type HormoneResult, type Sesso, suggerimenti } from "@/lib/engine";
import type { Momento, Nutrients } from "@/lib/nutrients";
import type { Valori } from "@/lib/volto";
import { Cambia } from "./cambia";
import { IconaFreccia } from "./icone";
import { Nutrienti } from "./nutrienti";
import { Punteggio, Striscia, usePassato } from "./punteggio";
import { Cause, Riga, RigaOrmone, Righe } from "./riga";
import { Scansione } from "./scansione";

export const valoriDi = (a: Analisi): Valori => Object.fromEntries(a.aree.map((x) => [x.id, x.valore]));

const elenco = (cibi: Cibo[]) => cibi.map((c, i) => (i ? c.nome.toLowerCase() : c.nome)).join(", ");

function Ormoni({ ormoni }: { ormoni: HormoneResult[] }) {
  const gruppi = [
    { titolo: "Contro di te", righe: ormoni.filter((o) => o.valore <= -12).sort((a, b) => a.valore - b.valore) },
    { titolo: "A tuo favore", righe: ormoni.filter((o) => o.valore >= 12).sort((a, b) => b.valore - a.valore) },
  ];
  const fermi = ormoni.filter((o) => Math.abs(o.valore) < 12);
  return (
    <section>
      <h2 className="text-3xl sm:text-4xl">Ormoni</h2>
      {gruppi.map(
        ({ titolo, righe }) =>
          righe.length > 0 && (
            <div key={titolo} className="mt-5">
              <h3 className="mb-1 text-lg text-testo-2">{titolo}</h3>
              <Righe>
                {righe.map((o) => {
                  const h = HORMONES[o.id];
                  return (
                    <RigaOrmone key={o.id} o={o}>
                      <h4 className="mb-1 font-semibold">Perché</h4>
                      <Cause cause={o.cause} />
                      <dl className="mt-4 grid gap-3">
                        {[h.su, h.giu].map((x) => (
                          <div key={x.titolo}>
                            <dt className="font-semibold">{x.titolo}</dt>
                            <dd className="text-testo-2">{elenco(x.cibi)}</dd>
                          </div>
                        ))}
                      </dl>
                      <Link href={`/app/cibi#${o.id}`} className="rimando mt-1">
                        {h.nome}: cibi, miti e fonti
                      </Link>
                    </RigaOrmone>
                  );
                })}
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

/** Le zone in ordine di tempo: prima quello che si vede domattina, poi quello che chiede mesi. */
const TEMPI: AreaId[][] = [["viso", "sguardo"], ["mascella"], ["muscoli"], ["pelle"], ["capelli"]];

function Aspetto({ aree }: { aree: AreaResult[] }) {
  return (
    <section>
      <h2 className="mb-4 text-3xl sm:text-4xl">Aspetto</h2>
      <ol>
        {TEMPI.map((gruppo) => (
          <li key={gruppo[0]} className="group grid grid-cols-[1rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[8.5rem_1rem_minmax(0,1fr)]">
            <h3 className="text-testo-2 max-sm:col-start-2 max-sm:pt-0.5 sm:pt-[1.15rem] sm:text-right">
              {AREAS[gruppo[0]].tempi.charAt(0).toUpperCase() + AREAS[gruppo[0]].tempi.slice(1)}
            </h3>
            <span className="relative max-sm:col-start-1 max-sm:row-span-2 max-sm:row-start-1" aria-hidden>
              <span className="absolute top-0 bottom-0 left-1/2 w-px bg-white/20 group-first:top-2 group-last:bottom-auto group-last:h-6" />
              <span
                className="scorre absolute top-2 left-1/2 size-3 -translate-x-1/2 rounded-full ring-4 ring-nero transition-colors duration-500 sm:top-6"
                style={{ background: colore(aree.find((a) => a.id === gruppo[0])!.valore) }}
              />
            </span>
            <div className="max-sm:col-start-2 max-sm:pb-3">
              <Righe>
                {gruppo.map((id) => {
                  const a = aree.find((x) => x.id === id)!;
                  return (
                    <Riga key={id} valore={a.valore} nome={AREAS[id].nome} testo={testoArea(id, a.valore)}>
                      <Cause cause={a.cause} />
                    </Riga>
                  );
                })}
              </Righe>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Risultato({
  nome,
  meta,
  immagine,
  nutrienti,
  momento,
  sesso,
  obiettivi,
  extra,
}: {
  nome: string;
  meta: string;
  immagine: string | null;
  nutrienti: Nutrients;
  momento: Momento;
  sesso: Sesso;
  obiettivi: string[];
  extra: ReactNode;
}) {
  const [n, setN] = useState(nutrienti);
  const [voto, passato] = usePassato<HTMLDivElement>();
  const simula = n !== nutrienti;
  const vero = useMemo(() => analizza(nutrienti, momento, sesso, obiettivi), [nutrienti, momento, sesso, obiettivi]);
  const a = useMemo(
    () => (simula ? analizza(n, momento, sesso, obiettivi) : vero),
    [simula, n, vero, momento, sesso, obiettivi],
  );
  const valori = useMemo(() => valoriDi(a), [a]);
  const sugg = useMemo(() => suggerimenti(nutrienti, momento, sesso, obiettivi), [nutrienti, momento, sesso, obiettivi]);

  const annulla = (
    <button type="button" className="pillola shrink-0" onClick={() => setN(nutrienti)}>
      Annulla
    </button>
  );

  return (
    <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] xl:gap-x-24">
      <header className="lg:sticky lg:top-6 lg:self-start">
        <div className="flex items-start gap-4">
          {immagine && (
            // eslint-disable-next-line @next/next/no-img-element -- miniatura salvata come data URL
            <img src={immagine} alt="" width={64} height={64} className="size-16 shrink-0 rounded-2xl object-cover" />
          )}
          <div className="min-w-0">
            <h1 className="line-clamp-3 text-[1.75rem] [overflow-wrap:anywhere] sm:text-3xl">{nome}</h1>
            <p className="mt-2 text-testo-2">{meta}</p>
          </div>
        </div>
        <Scansione valori={valori} className="mt-4 aspect-[5/4] max-lg:mx-auto max-lg:max-w-md" />
        <div ref={voto} className="mt-5">
          <Punteggio punteggio={a.punteggio} />
        </div>
        {simula && (
          <div className="mt-6 hidden items-center justify-between gap-4 lg:flex">
            <p>Simulazione: il pasto vero fa {vero.punteggio}.</p>
            {annulla}
          </div>
        )}
      </header>

      <div className="min-w-0">
        <Striscia punteggio={a.punteggio} visibile={passato} testo={simula ? `Invece di ${vero.punteggio}` : undefined}>
          {simula && annulla}
        </Striscia>
        <div className="grid grid-cols-1 gap-14">
          <Ormoni ormoni={a.ormoni} />
          <Aspetto aree={a.aree} />
          <Cambia originale={nutrienti} n={n} setN={setN} sugg={sugg} />
          <details className="border-y border-filo">
            <summary className="flex min-h-16 items-center justify-between gap-4">
              <h2 className="text-xl">Valori del pasto</h2>
              <IconaFreccia className="freccia size-5" />
            </summary>
            <Nutrienti n={n} />
          </details>
          {extra}
          <p className="text-[0.9375rem] text-testo-3">
            Stime da studi pubblicati, non misure né consigli medici. Un pasto solo non cambia il tuo aspetto.
          </p>
        </div>
      </div>
    </div>
  );
}
