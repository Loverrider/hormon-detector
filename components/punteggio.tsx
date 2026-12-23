"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { colorePunteggio, SCALA } from "@/lib/colore";
import { giudizioPunteggio } from "@/lib/engine";

/** La scala da pessimo a ottimo, con il punto in cui cade il pasto. */
export function Scala({ punteggio, className = "h-2.5" }: { punteggio: number; className?: string }) {
  return (
    <div className={`@container relative flex gap-[3px] ${className}`} aria-hidden>
      {SCALA.map((s) => (
        <span
          key={s.colore}
          className="rounded-[3px] first:rounded-l-full last:rounded-r-full"
          style={{ background: s.colore, flexGrow: s.ampiezza, flexBasis: 0 }}
        />
      ))}
      <span
        className="scorre absolute -inset-y-1.5 -left-[3px] w-1.5 rounded-full bg-testo ring-4 ring-nero transition-transform duration-600 ease-liquido"
        style={{ transform: `translateX(${Math.min(99, Math.max(1, punteggio))}cqw)` }}
      />
    </div>
  );
}

/** Il voto del pasto: numero, parola e posizione sulla scala. */
export function Punteggio({ punteggio }: { punteggio: number }) {
  return (
    <div>
      <p className="flex items-end gap-4" aria-live="polite">
        <span className="cifra text-[clamp(6rem,11vw,8.5rem)] tabular-nums">{punteggio}</span>
        <span className="pb-0.5">
          <span className="block text-testo-2">su 100</span>
          <span className="block text-2xl leading-tight font-bold font-stretch-[118%] tracking-tight">
            {giudizioPunteggio(punteggio)}
          </span>
        </span>
      </p>
      <Scala punteggio={punteggio} className="mt-7 h-2.5" />
    </div>
  );
}

/** Su telefono, il voto in cima allo schermo: scende al posto del logo e non sposta la pagina. */
export function Striscia({ punteggio, visibile, testo, children }: { punteggio: number | null; visibile: boolean; testo?: string; children?: ReactNode }) {
  return (
    <div
      inert={!visibile}
      className={`fixed inset-x-0 top-0 z-20 flex h-16 items-center gap-4 border-b border-filo bg-[#121317] px-5 transition-transform duration-400 ease-liquido sm:px-8 lg:hidden ${visibile ? "" : "-translate-y-[105%]"}`}
    >
      <span className="cifra min-w-[4.5rem] text-[2.6rem] tabular-nums">{punteggio}</span>
      <span className="min-w-0 flex-1">
        <span className="mb-2 block text-sm leading-none font-semibold">{testo ?? giudizioPunteggio(punteggio ?? 50)}</span>
        <Scala punteggio={punteggio ?? 50} className="h-1.5" />
      </span>
      {children}
    </div>
  );
}

/** Vero quando l'elemento è uscito dal bordo alto dello schermo. */
export function usePassato<T extends HTMLElement>() {
  const segno = useRef<T>(null);
  const [passato, setPassato] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setPassato(!e.isIntersecting && e.boundingClientRect.top < 0));
    if (segno.current) o.observe(segno.current);
    return () => o.disconnect();
  }, []);
  return [segno, passato] as const;
}

/** Il voto in piccolo, per gli elenchi. */
export function Voto({ punteggio, className = "size-12 text-lg" }: { punteggio: number; className?: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-bold font-stretch-[112%] text-nero tabular-nums ${className}`}
      style={{ background: colorePunteggio(punteggio) }}
      title={giudizioPunteggio(punteggio)}
    >
      {punteggio}
    </span>
  );
}
