import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { Composer } from "@/components/composer";
import { type PastoBreve, RighePasti } from "@/components/righe-pasti";
import { db, type Pasto, profilo } from "@/lib/supabase";

export const metadata: Metadata = { title: "Analizza" };

export default async function Analizza({ searchParams }: PageProps<"/app">) {
  const { correggi } = await searchParams;
  const supabase = await db();
  const id = z.uuid().safeParse(correggi);

  if (id.success) {
    const { data } = await supabase
      .from("hd_meals")
      .select("id, nome, descrizione, momento, alimenti, miniatura")
      .eq("id", id.data)
      .maybeSingle<Pick<Pasto, "id" | "nome" | "descrizione" | "momento" | "alimenti" | "miniatura">>();
    if (data) {
      const testo = data.alimenti.length
        ? data.alimenti.map((a) => `${a.nome} ${Math.round(a.grammi)} g`).join(", ")
        : (data.descrizione ?? "");
      return (
        <main className="entra mx-auto max-w-4xl pt-4 sm:pt-10">
          <h1 className="text-4xl sm:text-5xl">Correggi il pasto</h1>
          <p className="mt-3 mb-8 max-w-xl text-lg text-testo-2">
            Sistema alimenti e grammi di «{data.nome}». Il risultato di prima viene sostituito.
          </p>
          <Composer correzione={{ id: data.id, testo, momento: data.momento, miniatura: data.miniatura }} />
        </main>
      );
    }
  }

  const [{ data: ultimi }, p] = await Promise.all([
    supabase
      .from("hd_meals")
      .select("id, created_at, nome, momento, nutrienti, miniatura")
      .order("created_at", { ascending: false })
      .limit(3)
      .overrideTypes<PastoBreve[], { merge: false }>(),
    profilo(),
  ]);

  return (
    <main className="entra mx-auto max-w-4xl pt-4 sm:pt-10">
      <h1 className="text-3xl max-sm:mb-5 sm:text-5xl">Cosa hai mangiato?</h1>
      <p className="mt-3 mb-8 max-w-xl text-lg text-testo-2 max-sm:hidden">Scrivi il pasto, fotografalo o inserisci le quantità.</p>
      <Composer />
      {ultimi && ultimi.length > 0 && (
        <section className="mt-12">
          <div className="mb-2 flex items-baseline justify-between gap-4">
            <h2 className="text-2xl">Ultimi pasti</h2>
            <Link href="/app/diario" className="flex min-h-11 items-center text-testo-2 underline-offset-4 hover:underline">
              Tutto il diario
            </Link>
          </div>
          <RighePasti pasti={ultimi} profilo={p} />
        </section>
      )}
    </main>
  );
}
