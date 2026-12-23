import { colorePunteggio, SCALA } from "@/lib/colore";
import { giudizioPunteggio } from "@/lib/engine";

/** Il voto del pasto: numero, parola e posizione sulla scala. */
export function Punteggio({ punteggio }: { punteggio: number }) {
  return (
    <div aria-live="polite">
      <p className="flex items-end gap-3">
        <span className="text-[6.5rem] leading-[0.8] font-bold tracking-[-0.05em] tabular-nums">{punteggio}</span>
        <span className="pb-0.5">
          <span className="block text-testo-2">su 100</span>
          <span className="block text-2xl leading-tight font-bold tracking-tight">{giudizioPunteggio(punteggio)}</span>
        </span>
      </p>
      <div className="relative mt-7 flex h-2.5 gap-[3px]" aria-hidden>
        {SCALA.map((s) => (
          <span key={s.colore} className="rounded-[3px] first:rounded-l-full last:rounded-r-full" style={{ background: s.colore, flexGrow: s.ampiezza }} />
        ))}
        <span
          className="absolute -inset-y-1.5 w-1.5 -translate-x-1/2 rounded-full bg-testo ring-4 ring-nero transition-[left] duration-700 ease-liquido"
          style={{ left: `${Math.min(99, Math.max(1, punteggio))}%` }}
        />
      </div>
    </div>
  );
}

/** Il voto in piccolo, per gli elenchi. */
export function Voto({ punteggio }: { punteggio: number }) {
  return (
    <span
      className="grid size-12 shrink-0 place-items-center rounded-full text-lg font-bold text-nero tabular-nums"
      style={{ background: colorePunteggio(punteggio) }}
    >
      {punteggio}
    </span>
  );
}
