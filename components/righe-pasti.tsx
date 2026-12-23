import Link from "next/link";
import { ora } from "@/lib/date";
import { analizza } from "@/lib/engine";
import { MOMENTO_LABEL } from "@/lib/nutrients";
import type { Pasto, Profilo } from "@/lib/supabase";
import { Voto } from "./punteggio";

export type PastoBreve = Pick<Pasto, "id" | "created_at" | "nome" | "momento" | "nutrienti" | "miniatura">;

export function RighePasti({ pasti, profilo }: { pasti: PastoBreve[]; profilo: Profilo }) {
  return (
    <ul className="divide-y divide-filo">
      {pasti.map((p) => (
        <li key={p.id}>
          <Link href={`/app/pasto/${p.id}`} className="group flex items-center gap-4 rounded-xl py-3">
            <Voto punteggio={analizza(p.nutrienti, p.momento, profilo.sesso, profilo.obiettivi).punteggio} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold underline-offset-4 group-hover:underline">{p.nome}</span>
              <span className="block text-testo-2">
                {MOMENTO_LABEL[p.momento]}, {ora(new Date(p.created_at))}
              </span>
            </span>
            {p.miniatura && (
              // eslint-disable-next-line @next/next/no-img-element -- miniatura salvata come data URL
              <img src={p.miniatura} alt="" width={48} height={48} className="size-12 shrink-0 rounded-xl object-cover" />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
