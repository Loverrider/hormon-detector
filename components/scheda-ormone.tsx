"use client";

import { useEffect, useRef } from "react";
import { HORMONES, type HormoneInfo, PROVA_LABEL } from "@/lib/content";
import type { HormoneId } from "@/lib/engine";
import { IconaFreccia } from "./icone";
import { Segno } from "./riga";

const primi = (l: HormoneInfo["su"]["cibi"]) => l.slice(0, 3).map((c, i) => (i ? c.nome.toLowerCase() : c.nome)).join(", ");

/** Riga della guida: chiusa mostra i cibi principali, aperta li spiega tutti. */
export function SchedaOrmone({ id }: { id: HormoneId }) {
  const h = HORMONES[id];
  const ref = useRef<HTMLDetailsElement>(null);

  // I link "Scheda completa" arrivano con #ormone: la scheda si apre da sola.
  useEffect(() => {
    const apri = () => {
      if (location.hash === `#${id}` && ref.current) ref.current.open = true;
    };
    apri();
    addEventListener("hashchange", apri);
    return () => removeEventListener("hashchange", apri);
  }, [id]);

  const versi = [
    { ...h.su, forma: "su", valore: h.verso * 50 },
    { ...h.giu, forma: "giu", valore: h.verso * -50 },
  ] as const;

  return (
    <li id={id} className="scroll-mt-4">
      <details ref={ref} className="group">
        <summary className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 rounded-xl py-5 md:grid-cols-[13rem_1fr_auto]">
          <span>
            <span className="block text-xl leading-tight font-bold tracking-tight">{h.nome}</span>
            <span className="block text-testo-2">{h.breve}</span>
          </span>
          <span className="col-span-2 row-start-2 grid gap-x-8 gap-y-2 group-open:hidden md:col-span-1 md:row-start-auto md:grid-cols-2">
            {versi.map((v) => (
              <span key={v.forma} className="grid grid-cols-[auto_1fr] items-start gap-2.5">
                <Segno forma={v.forma} valore={v.valore} className="mt-0.5 size-5" />
                <span className="leading-snug">
                  <span className="sr-only">{v.titolo}: </span>
                  {primi(v.cibi)}
                </span>
              </span>
            ))}
          </span>
          <IconaFreccia className="freccia size-5 max-md:col-start-2 max-md:row-start-1 md:col-start-3" />
        </summary>
        <div className="grid gap-x-16 gap-y-8 pb-8 md:grid-cols-2">
          {versi.map((v) => (
            <div key={v.forma}>
              <h3 className="flex items-center gap-2.5 text-lg">
                <Segno forma={v.forma} valore={v.valore} className="size-6" />
                {v.titolo}
              </h3>
              <ul className="mt-2 divide-y divide-filo">
                {v.cibi.map((c) => (
                  <li key={c.nome} className="py-2 leading-snug">
                    <span className="block font-semibold">{c.nome}</span>
                    <span className="block text-testo-2">{c.perche}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="text-lg">In breve</h3>
            <p className="mt-1.5">{h.spiega}</p>
            {h.mito && (
              <p className="mt-4">
                <span className="font-semibold">Mito: {h.mito.falso}</span> {h.mito.vero}
              </p>
            )}
          </div>
          <div>
            <h3 className="text-lg">{PROVA_LABEL[h.prova]}</h3>
            <p className="mt-1.5">{h.nota}</p>
            <ul className="mt-2">
              {h.fonti.map((f) => (
                <li key={f.url}>
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block py-1.5 text-testo-2 underline underline-offset-4 hover:text-testo"
                  >
                    {f.titolo}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </details>
    </li>
  );
}
