import { colore, conSegno } from "@/lib/colore";
import type { Valori } from "@/lib/volto";
import { type ZonaId, ZONA_NOME } from "@/lib/zone";
import { Volto } from "./volto";

/** Dove cade ogni zona: altezza nel riquadro, distanza dal centro e sporgenza, in centesimi della sua altezza. */
const PUNTI: { id: ZonaId; lato: "left" | "right"; alto: number; centro: number; sporge: number }[] = [
  { id: "pelle", lato: "left", alto: 23, centro: 11, sporge: 0.75 },
  { id: "viso", lato: "left", alto: 60, centro: 17, sporge: 0.6 },
  { id: "capelli", lato: "right", alto: 9.5, centro: 12, sporge: 0.2 },
  { id: "sguardo", lato: "right", alto: 47.5, centro: 11.5, sporge: 0.7 },
  { id: "mascella", lato: "right", alto: 73, centro: 15.5, sporge: 0.45 },
];

/** Il volto con le cinque zone che un pasto muove, ognuna collegata al suo punto. */
export function Scansione({ valori, etichetta, className = "aspect-[5/4]" }: { valori: Valori | null; etichetta?: string; className?: string }) {
  return (
    <div data-scansione className={`@container-size relative w-full ${className}`}>
      <Volto valori={valori ?? VUOTI} className="size-full" />
      {valori && (
        <dl className="absolute inset-0" aria-label={etichetta}>
          {PUNTI.map(({ id, lato, alto, centro, sporge }) => {
            const v = valori[id] ?? 0;
            return (
              <div
                key={id}
                className={`absolute flex -translate-y-1/2 items-center gap-2 ${lato === "right" ? "flex-row-reverse text-right" : ""}`}
                style={{
                  [lato]: 0,
                  top: `calc(${alto}% + var(--giro-y, 0) * ${sporge}cqh)`,
                  width: `calc(50% - ${centro}cqh ${lato === "right" ? "-" : "+"} var(--giro-x, 0) * ${sporge}cqh)`,
                }}
              >
                <div className="scansione-voce shrink-0 leading-tight whitespace-nowrap">
                  <dt className="text-[0.8125rem] text-testo-2">
                    {id === "sguardo" && <span className="@max-[34rem]:hidden">Occhi (occhiaie)</span>}
                    <span className={id === "sguardo" ? "@min-[34rem]:hidden" : ""}>{ZONA_NOME[id]}</span>
                  </dt>
                  <dd className="text-lg font-bold font-stretch-[112%]">{conSegno(v)}</dd>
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
