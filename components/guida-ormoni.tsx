"use client";

import { useState, useSyncExternalStore } from "react";
import type { Classifica } from "@/lib/classifica";
import { HORMONE_ORDER, HORMONES, PROVA_LABEL } from "@/lib/content";
import type { HormoneId } from "@/lib/engine";
import { Misura, Segno } from "./riga";

const ascolta = (f: () => void) => {
  addEventListener("hashchange", f);
  return () => removeEventListener("hashchange", f);
};

/** Un ormone alla volta: chi lo alza, chi lo abbassa, cosa dicono gli studi. */
export function GuidaOrmoni({ classifica, scegliCibo }: { classifica: Classifica; scegliCibo: (nome: string) => void }) {
  const [toccato, setToccato] = useState<HormoneId | null>(null);
  // Dal risultato di un pasto si arriva qui con #insulina: l'ormone è già scelto.
  const indirizzo = useSyncExternalStore(ascolta, () => location.hash.slice(1), () => "");
  const id = toccato ?? HORMONE_ORDER.find((x) => x === indirizzo) ?? "insulina";
  const h = HORMONES[id];
  const versi = [
    { ...h.su, forma: "su", posti: classifica[id].su, valore: h.verso * 50 },
    { ...h.giu, forma: "giu", posti: classifica[id].giu, valore: h.verso * -50 },
  ] as const;

  return (
    <div className="relative">
      {HORMONE_ORDER.map((x) => (
        <span key={x} id={x} className="absolute -top-20" aria-hidden />
      ))}
      <div role="radiogroup" aria-label="Ormone" className="flex flex-wrap gap-2">
        {HORMONE_ORDER.map((x) => (
          <label key={x} className="pillola">
            <input type="radio" name="ormone" className="sr-only" checked={x === id} onChange={() => setToccato(x)} />
            {HORMONES[x].nome}
          </label>
        ))}
      </div>

      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div aria-live="polite">
          <h3 className="text-3xl leading-tight font-bold font-stretch-[120%] tracking-tight">{h.nome}</h3>
          <p className="mt-1 text-lg text-testo-2">{h.breve}</p>
          <p className="mt-5">{h.spiega}</p>
          {h.mito && (
            <p className="mt-5">
              <span className="font-semibold">«{h.mito.falso}»</span> È falso. {h.mito.vero}
            </p>
          )}
          <h4 className="mt-7 font-semibold">{PROVA_LABEL[h.prova]}</h4>
          <p className="mt-1 text-testo-2">{h.nota}</p>
          <ul className="mt-2">
            {h.fonti.map((f) => (
              <li key={f.url}>
                <a href={f.url} target="_blank" rel="noreferrer" className="rimando">
                  {f.titolo}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          {versi.map((v) => (
            <div key={v.forma}>
              <h4 className="flex items-center gap-3 text-xl font-bold">
                <Segno forma={v.forma} valore={v.valore} className="size-8" />
                {v.titolo}
              </h4>
              <ul className="mt-3 divide-y divide-filo">
                {v.cibi.map((c) => (
                  <li key={c.nome} className="py-2.5 leading-snug">
                    <span className="block font-semibold">{c.nome}</span>
                    {c.perche && <span className="block text-testo-2">{c.perche}</span>}
                  </li>
                ))}
              </ul>
              {v.posti.length > 0 && (
                <>
                  <h5 className="mt-6 text-testo-2">I più forti in archivio, per porzione</h5>
                  <ul className="mt-1">
                    {v.posti.map((p) => (
                      <li key={p.nome}>
                        <button
                          type="button"
                          onClick={() => scegliCibo(p.nome)}
                          className="group flex min-h-11 w-full items-center justify-between gap-4 rounded-xl text-left"
                        >
                          <span className="min-w-0 leading-snug underline-offset-4 group-hover:underline">
                            {p.nome} <span className="whitespace-nowrap text-testo-3">{p.grammi} g</span>
                          </span>
                          <Misura valore={p.valore} className="w-14" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
