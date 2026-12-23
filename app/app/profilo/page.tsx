import type { Metadata } from "next";
import Link from "next/link";
import { esci } from "@/app/actions";
import { ModuloElimina, ModuloPassword, ModuloProfilo } from "@/components/moduli-profilo";
import { profilo, richiediUtente } from "@/lib/supabase";

export const metadata: Metadata = { title: "Profilo" };

export default async function PaginaProfilo() {
  const [u, p] = await Promise.all([richiediUtente(), profilo()]);
  return (
    <main className="entra mx-auto grid max-w-4xl gap-6 pt-4 sm:pt-8">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl sm:text-5xl">Profilo</h1>
          <p className="mt-2 truncate text-testo-2">{u.email}</p>
        </div>
        <form action={esci}>
          <button className="btn btn-vetro">Esci</button>
        </form>
      </div>
      <section className="vetro p-5 sm:p-8">
        <h2 className="mb-6 text-2xl">I tuoi obiettivi</h2>
        <ModuloProfilo profilo={p} />
      </section>
      <section className="vetro grid gap-10 p-5 sm:grid-cols-2 sm:p-8">
        <div>
          <h2 className="mb-5 text-2xl">Password</h2>
          <ModuloPassword />
        </div>
        <div>
          <h2 className="mb-2 text-2xl">Elimina account</h2>
          <p className="mb-5 text-testo-2">Cancella subito account, pasti e miniature. Non si può annullare.</p>
          <ModuloElimina />
        </div>
      </section>
      <Link href="/privacy" className="flex min-h-11 items-center justify-self-start text-testo-2 underline-offset-4 hover:underline">
        Come usiamo i tuoi dati
      </Link>
    </main>
  );
}
