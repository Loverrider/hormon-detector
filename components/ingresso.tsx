"use client";

import Link from "next/link";
import { useState } from "react";
import type { Valori } from "@/lib/volto";
import { Accesso } from "./accesso";
import { Marchio } from "./marchio";
import { Scansione } from "./scansione";
import { Voto } from "./punteggio";

export type Esempio = { nome: string; punteggio: number; valori: Valori };

/** La porta: una schermata sola. Il volto cambia con il pasto d'esempio che scegli. */
export function Ingresso({ esempi, cibi, nuovo, da }: { esempi: Esempio[]; cibi: number; nuovo: boolean; da: string }) {
  const [scelto, setScelto] = useState(0);
  return (
    <div className="pagina">
      <main
        id="contenuto"
        className="mx-auto grid min-h-svh max-w-[90rem] grid-cols-1 px-5 pb-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_21rem] lg:grid-rows-[auto_1fr_auto] lg:gap-x-8 xl:px-12"
      >
        <div className="lg:col-span-3">
          <Marchio href="/login" />
        </div>

        <div className="contents lg:col-start-1 lg:row-start-2 lg:block lg:self-center">
          <h1 className="order-3 mt-5 text-[clamp(1.75rem,7.6vw,2.75rem)] lg:mt-0 lg:text-[clamp(2.4rem,3.7vw,3.7rem)]">
            L’analisi dei pasti che ti si legge in faccia
          </h1>
          <p className="order-4 mt-3 max-w-sm text-testo-2 lg:mt-6 lg:text-lg">
            Scrivi cosa hai mangiato: 10 ormoni e 6 zone del tuo aspetto, da {cibi} cibi e piatti italiani.
          </p>
        </div>

        <div className="order-1 mx-auto w-full max-w-[21rem] sm:max-w-md lg:col-start-2 lg:row-start-2 lg:max-w-[40rem] lg:self-center">
          <Scansione valori={esempi[scelto].valori} className="max-lg:aspect-[5/4] lg:h-[min(68svh,78vw-32rem,38.5rem)]" />
        </div>

        <div
          role="group"
          aria-label="Pasti d’esempio"
          className="order-2 mt-3 grid grid-cols-3 gap-2 lg:col-span-2 lg:col-start-2 lg:row-start-3 lg:mt-0 lg:flex lg:self-end xl:col-span-1 xl:justify-center"
        >
          {esempi.map((e, i) => (
            <button
              key={e.nome}
              type="button"
              aria-pressed={i === scelto}
              onClick={() => setScelto(i)}
              className="pillola justify-center px-2 leading-tight max-lg:flex-col max-lg:gap-1.5 max-lg:rounded-2xl max-lg:py-2.5 max-lg:text-center max-lg:text-[0.8125rem] lg:pr-4 lg:pl-1.5 lg:whitespace-nowrap"
            >
              <Voto punteggio={e.punteggio} className="size-8 text-sm" />
              {e.nome}
            </button>
          ))}
        </div>

        <div className="order-5 mx-auto mt-8 w-full max-w-md lg:col-start-3 lg:row-start-2 lg:mt-0 lg:self-center">
          <Accesso nuovo={nuovo} da={da} />
        </div>

        <footer className="order-6 mt-8 flex flex-wrap items-center gap-x-6 text-[0.9375rem] text-testo-3 lg:col-start-1 lg:row-start-3 lg:mt-0 lg:max-w-xs lg:self-end">
          <p>Stime da studi pubblicati, non misure né consigli medici.</p>
          <Link href="/privacy" className="rimando text-testo-3">
            Privacy
          </Link>
        </footer>
      </main>
    </div>
  );
}
