import type { Metadata } from "next";
import Link from "next/link";
import { Marchio } from "@/components/marchio";
import { ChiediLink, SceltaPassword } from "@/components/recupero";
import { utente } from "@/lib/supabase";

export const metadata: Metadata = { title: "Recupera la password" };

/** Due passi sulla stessa pagina: si chiede il link, poi chi ci arriva dal link sceglie la password nuova. */
export default async function ResetPassword({ searchParams }: PageProps<"/reset-password">) {
  const u = await utente();
  const scaduto = (await searchParams).scaduto === "1";
  return (
    <div className="pagina">
      <main id="contenuto" className="mx-auto flex min-h-svh max-w-[25rem] flex-col px-5 pb-10">
        <Marchio href="/login" />
        <div className="pt-[clamp(1.5rem,12svh,8rem)]">
          <h1 className="text-[1.75rem]">{u?.recupero ? "Scegli una nuova password" : "Recupera la password"}</h1>
          <p className="mt-2.5 mb-5 text-testo-2 [overflow-wrap:anywhere]">
            {u?.recupero
              ? `Per ${u.email}. Gli altri dispositivi collegati escono da soli.`
              : scaduto
                ? "Quel link è scaduto o è già stato usato. Scrivi la tua email e ne arriva un altro."
                : "Scrivi l’email del tuo account: arriva un link per sceglierne una nuova."}
          </p>
          {u?.recupero ? <SceltaPassword email={u.email} /> : <ChiediLink />}
          {!u?.recupero && (
            <Link href={u ? "/profilo" : "/login"} className="rimando mt-3">
              {u ? "Torna al profilo" : "Torna all’accesso"}
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
