import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PastoSalvato } from "@/components/pasto-salvato";
import { Testata } from "@/components/testata";
import { num } from "@/lib/colore";
import { nomeGiorno } from "@/lib/date";
import { pasto } from "@/lib/pasti";
import { SLOT_NOME } from "@/lib/slot";
import { profilo, richiediUtente } from "@/lib/supabase";

export const metadata: Metadata = { title: "Pasto salvato" };

export default async function PaginaPastoSalvato({ params, searchParams }: PageProps<"/diario/[id]">) {
  const [{ id }, { nuovo }] = await Promise.all([params, searchParams]);
  await richiediUtente();
  const [m, p] = await Promise.all([pasto(id), profilo()]);
  if (!m) notFound();
  return (
    <main id="contenuto">
      <Testata
        titolo={m.nome}
        sotto={`${SLOT_NOME[m.slot]}, ${nomeGiorno(m.giorno).toLowerCase()} alle ${m.ora}, ${num(m.kcal)} kcal`}
        indietro={{ href: `/diario?giorno=${m.giorno}`, nome: "Diario" }}
      >
        {m.miniatura && (
          // eslint-disable-next-line @next/next/no-img-element -- miniatura salvata nel pasto, data URL
          <img src={m.miniatura} alt="" width={64} height={64} className="size-16 rounded-xl object-cover" />
        )}
      </Testata>
      <PastoSalvato m={m} taratura={{ sesso: p.sesso, zone: p.zone, eta: p.eta }} nuovo={nuovo === "1"} />
    </main>
  );
}
