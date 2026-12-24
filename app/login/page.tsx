import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Accesso } from "@/components/accesso";
import { Marchio } from "@/components/marchio";
import { Scansione } from "@/components/scansione";
import { FOODS } from "@/lib/foods";
import { dopoAccesso } from "@/lib/percorsi";
import { utente } from "@/lib/supabase";
import type { Valori } from "@/lib/volto";

export const metadata: Metadata = {
  title: { absolute: "Hormon Detector: l’analisi dei pasti che ti si legge in faccia" },
};

/** Il volto in allerta: valori d'esempio, uguali per tutti. */
const ALLERTA: Valori = { pelle: -42, viso: -74, mascella: -51, sguardo: -41, capelli: -19 };

const NOTE: Record<string, string> = {
  scaduto: "Il link è scaduto o è già stato usato. Accedi, oppure fattene mandare un altro.",
  addio: "Account eliminato, insieme a tutti i tuoi pasti.",
};

export default async function Login({ searchParams }: PageProps<"/login">) {
  const p = await searchParams;
  const dopo = dopoAccesso(p.da);
  if (await utente()) redirect(dopo);
  const nota = Object.keys(NOTE).find((k) => p[k] === "1");
  return (
    <div className="pagina">
      <main
        id="contenuto"
        className="group mx-auto grid min-h-svh max-w-[82rem] grid-cols-1 content-start px-5 pb-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_24.5rem] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:content-stretch lg:gap-x-16 xl:px-12"
      >
        <div className="max-lg:[@media(height<40rem)]:-mb-2 lg:col-span-2">
          <Marchio href="/login" />
        </div>

        <div className="contents lg:grid lg:content-center">
          <Scansione
            valori={ALLERTA}
            etichetta="Esempio di pasto sfavorevole"
            className="mx-auto h-[min(240px,26svh)] max-w-[25rem] sm:max-w-md lg:h-[min(60svh,34rem)] lg:max-w-none [@media(height<40rem)]:max-lg:h-[7.5rem] [@media(height<46rem)]:max-lg:group-has-[[data-nuovo]]:hidden"
          />
          <div className="mt-3 text-center sm:mx-auto sm:max-w-md lg:mt-7 lg:max-w-2xl">
            <h1 className="text-[clamp(1.375rem,6.6vw,1.75rem)] lg:text-[clamp(2.25rem,3.2vw,3rem)]">L’analisi dei pasti che ti si legge in faccia</h1>
            <p className="mt-2 text-testo-2 lg:mx-auto lg:mt-4 lg:max-w-lg lg:text-lg [@media(height<44rem)]:max-lg:hidden">
              10 ormoni e 5 zone del tuo aspetto, da {FOODS.length} cibi e piatti italiani.
            </p>
          </div>
        </div>

        <div className="mx-auto mt-4 w-full max-w-md sm:mt-6 lg:col-start-2 lg:row-start-2 lg:mt-0 lg:self-center">
          {nota && (
            <p role="status" className="mb-3 rounded-xl bg-white/8 px-3.5 py-2.5 text-[0.9375rem] leading-snug">
              {NOTE[nota]}
            </p>
          )}
          <Accesso nuovo={p.nuovo === "1"} da={dopo} />
        </div>

        <footer className="mx-auto mt-6 flex max-w-md flex-wrap items-center justify-center gap-x-5 text-center text-[0.9375rem] text-testo-3 lg:col-span-2 lg:mt-0 lg:max-w-none">
          <p>Volto d’esempio. Stime da studi pubblicati, non misure né consigli medici.</p>
          <Link href="/privacy" className="rimando text-testo-3">
            Privacy
          </Link>
        </footer>
      </main>
    </div>
  );
}
