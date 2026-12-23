import type { Metadata } from "next";
import Link from "next/link";
import { esci } from "@/app/actions";
import { ModuloElimina, ModuloPassword, ModuloProfilo } from "@/components/moduli-profilo";
import { profilo, richiediUtente } from "@/lib/supabase";

export const metadata: Metadata = { title: "Profilo" };

export default async function PaginaProfilo() {
  const [u, p] = await Promise.all([richiediUtente(), profilo()]);
  return (
    <main id="contenuto" className="grid grid-cols-1 gap-12 pt-2 sm:pt-4">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl sm:text-5xl">Profilo</h1>
          <p className="mt-2 truncate text-testo-2">{u.email}</p>
        </div>
        <form action={esci}>
          <button className="btn btn-piano">Esci</button>
        </form>
      </div>
      <section>
        <ModuloProfilo profilo={p} />
      </section>
      <section className="grid gap-x-16 gap-y-12 border-t border-filo pt-10 sm:grid-cols-2">
        <div>
          <h2 className="mb-5 text-2xl sm:text-3xl">Password</h2>
          <ModuloPassword />
        </div>
        <div>
          <h2 className="mb-2 text-2xl sm:text-3xl">{u.condiviso ? "Elimina i tuoi dati" : "Elimina account"}</h2>
          <p className="mb-5 text-testo-2">
            {u.condiviso
              ? "Pasti, foto e preferenze spariscono subito. Il login resta, perché lo usi in un’altra app."
              : "Account, pasti e foto spariscono subito."}
          </p>
          <ModuloElimina testo={u.condiviso ? "Elimina i miei dati" : "Elimina account e pasti"} />
        </div>
      </section>
      <Link href="/privacy" className="rimando justify-self-start">
        Privacy
      </Link>
    </main>
  );
}
