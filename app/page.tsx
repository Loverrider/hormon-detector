import Link from "next/link";
import { redirect } from "next/navigation";
import { Demo } from "@/components/demo";
import { Testata } from "@/components/nav";
import { Piede } from "@/components/piede";
import { utente } from "@/lib/supabase";

export default async function Home() {
  if (await utente()) redirect("/app");
  return (
    <>
      <Testata />
      <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <h1 className="entra max-w-4xl pt-8 text-[clamp(2.5rem,7vw,5rem)] sm:pt-14">Quello che mangi ti si legge in faccia</h1>
        <p className="entra mt-5 max-w-xl text-lg text-testo-2" style={{ "--i": 1 } as React.CSSProperties}>
          Scrivi un pasto. Vedi come muove 10 ormoni e cosa cambia su viso, mascella, pelle, sguardo, capelli e muscoli.
        </p>
        <Demo />

        <section className="vetro mt-6 grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div>
            <h2 className="text-3xl sm:text-4xl">Fallo con i tuoi pasti</h2>
            <p className="mt-3 text-testo-2">Un account con email e password, gratis.</p>
            <Link href="/login?nuovo=1" className="btn btn-pieno mt-6 max-sm:w-full">
              Crea il tuo account
            </Link>
          </div>
          <dl className="grid gap-5">
            {[
              ["Foto o descrizione", "Un’AI riconosce il piatto, stima le quantità e scrive consigli su quello che hai davanti."],
              ["Quantità esatte", "Sale, zuccheri, proteine: copi i numeri dall’etichetta e il calcolo usa quelli."],
              ["Diario", "Ogni pasto resta salvato: vedi l’andamento dei giorni e quali ormoni lavorano contro di te."],
              ["I tuoi obiettivi", "Scegli se conta di più pelle, mascella o muscoli e il punteggio si adatta."],
            ].map(([t, d]) => (
              <div key={t}>
                <dt className="font-semibold">{t}</dt>
                <dd className="text-testo-2">{d}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <Piede />
    </>
  );
}
