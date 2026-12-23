import { colore } from "@/lib/colore";
import type { Fase } from "@/lib/engine";

/** Cosa succede dopo il pasto, dalla prima ora alle settimane. */
export function Linea({ fasi }: { fasi: Fase[] }) {
  return (
    <ol className="grid gap-x-8 md:-mb-8 md:grid-cols-3">
      {fasi.map((f, i) => (
        <li key={f.quando} className="relative pb-8 pl-7 max-md:last:pb-0 md:pt-7 md:pl-0">
          <span
            className={`absolute bg-white/15 max-md:top-3 max-md:-bottom-1 max-md:left-[5px] max-md:w-px md:top-[5px] md:right-0 md:left-0 md:h-px ${
              i < fasi.length - 1 ? "md:-right-8" : "max-md:hidden"
            }`}
            aria-hidden
          />
          <span
            className="absolute top-1.5 left-0 size-[11px] rounded-full md:top-0"
            style={{
              background: colore(f.valore),
              boxShadow: `0 0 0 3px #0c0e10, 0 0 16px 1px ${colore(f.valore)}`,
              transition: "background-color .7s, box-shadow .7s",
            }}
            aria-hidden
          />
          <p className="text-sm text-testo-3">{f.quando}</p>
          <p className="mt-0.5 font-semibold">{f.titolo}</p>
          <p className="mt-1 text-testo-2">{f.testo}</p>
        </li>
      ))}
    </ol>
  );
}
