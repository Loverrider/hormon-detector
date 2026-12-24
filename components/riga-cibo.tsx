import Link from "next/link";
import { IconaAvanti } from "./icone";
import { Voto } from "./punteggio";

/** Un cibo negli elenchi: nome, porzione, voto. */
export function RigaCibo({ id, nome, sotto, voto, prodotto = false }: { id: string; nome: string; sotto: string; voto: number; prodotto?: boolean }) {
  return (
    <li>
      <Link href={`/cibi/${id}`} prefetch={false} className="riga">
        <span className="min-w-0 flex-1">
          <span className="block font-semibold [overflow-wrap:anywhere]">{nome}</span>
          <span className="block text-[0.9375rem] text-testo-2">{sotto}</span>
        </span>
        {prodotto && <span className="sr-only">Prodotto confezionato.</span>}
        <Voto punteggio={voto} />
        <IconaAvanti className="-mr-1 size-4 shrink-0 text-testo-3" />
      </Link>
    </li>
  );
}
