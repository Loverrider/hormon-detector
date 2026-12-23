import Link from "next/link";
import { colore, daPunteggio } from "@/lib/colore";
import { ora } from "@/lib/date";
import { analizza, giudizioPunteggio } from "@/lib/engine";
import { MOMENTO_LABEL } from "@/lib/nutrients";
import type { Pasto, Profilo } from "@/lib/supabase";

/** Versione piccola della goccia: cerchio riempito fino al punteggio. */
export function Pallina({ punteggio, className = "size-14 text-lg" }: { punteggio: number; className?: string }) {
  const c = colore(daPunteggio(punteggio));
  return (
    <span
      className={`largo grid shrink-0 place-items-center rounded-full tabular-nums shadow-[inset_0_0_0_1px_rgb(255_255_255/0.22),inset_0_6px_10px_-4px_rgb(255_255_255/0.35)] ${className}`}
      style={{
        background: `linear-gradient(to top, color-mix(in oklab, ${c} 78%, #000) ${punteggio}%, rgb(0 0 0 / 0.35) ${punteggio}%)`,
      }}
    >
      {punteggio}
    </span>
  );
}

export type PastoBreve = Pick<Pasto, "id" | "created_at" | "nome" | "momento" | "nutrienti" | "miniatura">;

export function RighePasti({ pasti, profilo }: { pasti: PastoBreve[]; profilo: Profilo }) {
  return (
    <ul className="divide-y divide-white/[0.07]">
      {pasti.map((p) => {
        const { punteggio } = analizza(p.nutrienti, p.momento, profilo.sesso, profilo.obiettivi);
        return (
          <li key={p.id}>
            <Link href={`/app/pasto/${p.id}`} className="group flex items-center gap-4 py-3">
              <Pallina punteggio={punteggio} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold underline-offset-4 group-hover:underline">{p.nome}</span>
                <span className="block text-testo-3">
                  {MOMENTO_LABEL[p.momento]}, {ora(new Date(p.created_at))}
                </span>
              </span>
              <span className="hidden text-testo-2 sm:block">{giudizioPunteggio(punteggio)}</span>
              {p.miniatura && (
                // eslint-disable-next-line @next/next/no-img-element -- miniatura salvata come data URL
                <img src={p.miniatura} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
