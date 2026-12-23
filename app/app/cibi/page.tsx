import type { Metadata } from "next";
import { Cibi } from "@/components/cibi";
import { classifica } from "@/lib/classifica";
import { N_PRODOTTI } from "@/lib/prodotti";

export const metadata: Metadata = { title: "Cibi e ormoni" };

export default function PaginaCibi() {
  return (
    <main id="contenuto" className="pt-2 sm:pt-4">
      <h1 className="mb-6 text-4xl sm:text-5xl">Quali ormoni muove un cibo</h1>
      <Cibi classifica={classifica()} />
      <p className="mt-16 max-w-3xl text-[0.9375rem] text-testo-3">
        Stime da studi pubblicati, non misure né consigli medici.
        {N_PRODOTTI > 0 && (
          <>
            {" "}
            I dati di {N_PRODOTTI.toLocaleString("it-IT", { useGrouping: "always" })} prodotti confezionati vengono da{" "}
            <a href="https://it.openfoodfacts.org" target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-testo">
              Open Food Facts
            </a>
            , licenza ODbL.
          </>
        )}
      </p>
    </main>
  );
}
