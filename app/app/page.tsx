import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { Composer } from "@/components/composer";
import { type PastoBreve, RighePasti } from "@/components/righe-pasti";
import { db, type Pasto, profilo } from "@/lib/supabase";

export const metadata: Metadata = { title: "Pasto" };

export default async function Analizza({ searchParams }: PageProps<"/app">) {
  const { correggi } = await searchParams;
  const supabase = await db();
  const id = z.uuid().safeParse(correggi);
  const p = await profilo();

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
        <main id="contenuto" className="pt-2 sm:pt-4">
          <h1 className="mb-6 text-4xl sm:text-5xl">Correggi il pasto</h1>
          <Composer correzione={{ id: data.id, testo, momento: data.momento, miniatura: data.miniatura }} {...p} />
        </main>
      );
    }
  }

  const { data: ultimi } = await supabase
    .from("hd_meals")
    .select("id, created_at, nome, momento, nutrienti, miniatura")
    .order("created_at", { ascending: false })
    .limit(3)
    .overrideTypes<PastoBreve[], { merge: false }>();

  return (
    <main id="contenuto" className="pt-2 sm:pt-4">
      <h1 className="mb-6 text-4xl sm:text-5xl">Cosa hai mangiato?</h1>
      <Composer {...p} />
      {ultimi && ultimi.length > 0 && (
        <section className="mt-16">
          <div className="mb-2 flex items-baseline justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl">Ultimi pasti</h2>
            <Link href="/app/diario" className="rimando">
              Apri il diario
            </Link>
          </div>
          <RighePasti pasti={ultimi} profilo={p} />
        </section>
      )}
    </main>
  );
}
