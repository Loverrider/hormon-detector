import Link from "next/link";
import { redirect } from "next/navigation";
import { Demo } from "@/components/demo";
import { Marchio } from "@/components/marchio";
import { utente } from "@/lib/supabase";

export default async function Home() {
  if (await utente()) redirect("/app");
  return (
    <main className="mx-auto max-w-6xl px-5 sm:px-8">
      <Marchio />
      <h1 className="max-w-3xl pt-6 text-[clamp(2.4rem,7vw,4.25rem)] sm:pt-10">Quello che mangi ti si legge in faccia</h1>
      <p className="mt-4 max-w-md text-lg text-testo-2">Scrivi un pasto e guarda quali ormoni muove.</p>
      <Demo />
      <section className="mt-20 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 border-t border-filo pt-10">
        <div>
          <h2 className="text-3xl">Salva i tuoi pasti</h2>
          <p className="mt-2 text-testo-2">Foto, quantità esatte e diario. Gratis.</p>
        </div>
        <Link href="/login?nuovo=1" className="btn btn-pieno max-sm:w-full">
          Crea account
        </Link>
      </section>
      <Link href="/privacy" className="mt-10 inline-flex min-h-11 items-center text-testo-3 hover:text-testo">
        Privacy
      </Link>
    </main>
  );
}
