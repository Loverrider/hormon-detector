import { colorePunteggio, SCALA } from "@/lib/colore";
import { giudizioPunteggio } from "@/lib/engine";

/** La scala del voto in tre tratti, con il punto in cui cade il pasto. */
export function Scala({ punteggio, className = "h-1.5" }: { punteggio: number; className?: string }) {
  return (
    <div className={`@container relative flex gap-0.5 ${className}`} aria-hidden>
      {SCALA.map((s) => {
        const qui = s.colore === colorePunteggio(punteggio);
        return (
          <span
            key={s.colore}
            className="rounded-[2px] transition-colors duration-300 first:rounded-l-full last:rounded-r-full"
            style={{ background: qui ? s.colore : "rgb(255 255 255 / 0.14)", flexGrow: s.ampiezza, flexBasis: 0 }}
          />
        );
      })}
      <span
        className="absolute -inset-y-1.5 -left-0.5 w-1 rounded-full bg-testo ring-3 ring-nero transition-transform duration-500 ease-liquido"
        style={{ transform: `translateX(${Math.min(99, Math.max(1, punteggio))}cqw)` }}
      />
    </div>
  );
}

/** Il voto grande: numero, parola e posizione sulla scala. */
export function Punteggio({ punteggio, testo }: { punteggio: number; testo?: string }) {
  return (
    <div>
      <p className="flex items-end gap-3.5" aria-live="polite">
        <span className="cifra text-[5.25rem]">{punteggio}</span>
        <span className="pb-0.5 leading-tight">
          <span className="block text-xl font-bold font-stretch-[112%]" style={{ color: colorePunteggio(punteggio) }}>
            {giudizioPunteggio(punteggio)}
          </span>
          <span className="block text-testo-2">{testo ?? "su 100"}</span>
        </span>
      </p>
      <Scala punteggio={punteggio} className="mt-6 h-1.5" />
    </div>
  );
}

/** Il voto negli elenchi: numero colorato su superficie neutra. */
export function Voto({ punteggio, className = "h-9 min-w-11 text-[1.0625rem]" }: { punteggio: number; className?: string }) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-[10px] bg-white/7 px-1.5 leading-none font-bold font-stretch-[112%] ${className}`}
      style={{ color: colorePunteggio(punteggio) }}
      title={`${giudizioPunteggio(punteggio)}: ${punteggio} su 100`}
    >
      {punteggio}
    </span>
  );
}
