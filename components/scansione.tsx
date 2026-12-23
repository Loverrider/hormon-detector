import { colore, conSegno } from "@/lib/colore";
import { AREAS } from "@/lib/content";
import type { AreaId } from "@/lib/engine";
import type { Valori } from "@/lib/volto";
import { Volto } from "./volto";

/** Dove cade ogni zona: altezza nel riquadro e distanza dal centro, in centesimi della sua altezza. */
const PUNTI: { id: AreaId; lato: "left" | "right"; alto: number; centro: number }[] = [
  { id: "pelle", lato: "left", alto: 19, centro: 11.5 },
  { id: "viso", lato: "left", alto: 60, centro: 21.5 },
  { id: "capelli", lato: "right", alto: 9, centro: 14 },
  { id: "sguardo", lato: "right", alto: 41, centro: 17.5 },
  { id: "mascella", lato: "right", alto: 82, centro: 17.5 },
];

/** Il volto con le cinque zone che un pasto muove, ognuna collegata al suo punto. */
export function Scansione({ valori, className = "aspect-[5/4]" }: { valori: Valori | null; className?: string }) {
  return (
    <div className={`@container-size relative w-full ${className}`}>
      <Volto valori={valori ?? VUOTI} className="size-full" />
      {valori && (
        <dl className="absolute inset-0">
          {PUNTI.map(({ id, lato, alto, centro }) => {
            const v = valori[id] ?? 0;
            return (
              <div
                key={id}
                className={`absolute flex -translate-y-1/2 items-center gap-2 ${lato === "right" ? "flex-row-reverse text-right" : ""}`}
                style={{ [lato]: 0, top: `${alto}%`, width: `calc(50% - ${centro}cqh)` }}
              >
                <div className="shrink-0 leading-tight">
                  <dt className="text-[0.8125rem] text-testo-2">{AREAS[id].nome}</dt>
                  <dd className="text-lg font-bold font-stretch-[112%] tabular-nums">{conSegno(v)}</dd>
                </div>
                <span className="h-px flex-1 bg-white/35" aria-hidden />
                <span
                  className="scorre -ml-2 size-2.5 shrink-0 rounded-full ring-3 ring-nero transition-colors duration-500 [dl_.flex-row-reverse_&]:-mr-2 [dl_.flex-row-reverse_&]:ml-0"
                  style={{ background: colore(v) }}
                  aria-hidden
                />
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
}

const VUOTI: Valori = {};
