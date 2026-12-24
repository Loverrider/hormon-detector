import Link from "next/link";
import type { ReactNode } from "react";
import { IconaIndietro } from "./icone";

/** Testa di una pagina. Nelle pagine di dettaglio il ritorno alla sezione sta sopra al titolo. */
export function Testata({ titolo, sotto, indietro, children }: { titolo: ReactNode; sotto?: ReactNode; indietro?: { href: string; nome: string }; children?: ReactNode }) {
  return (
    <header className={indietro ? "pt-1.5 pb-5" : "pt-5 pb-5 lg:pt-4"}>
      {indietro && (
        <Link href={indietro.href} className="-ml-2 inline-flex min-h-11 items-center gap-0.5 rounded-xl pr-3 pl-0.5 font-semibold text-testo-2 hover:text-testo">
          <IconaIndietro className="size-5" />
          {indietro.nome}
        </Link>
      )}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[1.875rem] [overflow-wrap:anywhere] sm:text-4xl">{titolo}</h1>
          {sotto && <p className="mt-1.5 text-testo-2">{sotto}</p>}
        </div>
        {children && <div className="flex shrink-0 items-center gap-2">{children}</div>}
      </div>
    </header>
  );
}

export const Avvertenza = () => (
  <p className="px-1 text-[0.9375rem] leading-snug text-testo-3">Stime da studi pubblicati, non misure né consigli medici.</p>
);
