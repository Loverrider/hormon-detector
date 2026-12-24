import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Compositore } from "@/components/compositore";
import { Testata } from "@/components/testata";
import { eGiorno, ora } from "@/lib/date";
import { PER_ID } from "@/lib/foods";
import { oggi, pasto, recenti } from "@/lib/pasti";
import { type Riga, rigaDaCibo, rigaDaProdotto } from "@/lib/piatto";
import { prodotto } from "@/lib/prodotti";
import { eSlot } from "@/lib/slot";
import { profilo, richiediUtente } from "@/lib/supabase";

export const metadata: Metadata = { title: "Pasto" };

const righe = (id: string[]): Riga[] =>
  id.flatMap((x) => {
    const f = PER_ID.get(x);
    if (f) return [rigaDaCibo(f)];
    const p = prodotto(x);
    return p ? [rigaDaProdotto(p)] : [];
  });

export default async function PaginaPasto({ searchParams }: PageProps<"/pasto">) {
  const { slot, giorno, correggi } = await searchParams;
  await richiediUtente();
  const g = oggi();
  const [p, r, m] = await Promise.all([profilo(), recenti(), typeof correggi === "string" ? pasto(correggi) : null]);
  if (correggi !== undefined && !m) notFound();
  return (
    <main id="contenuto">
      <Testata titolo={m ? "Correggi il pasto" : "Cosa hai mangiato?"} indietro={m ? { href: `/diario/${m.id}`, nome: "Pasto salvato" } : undefined} />
      <Compositore
        key={m?.id ?? "nuovo"}
        oggi={g}
        adesso={ora(new Date())}
        slotScelto={eSlot(slot) ? slot : null}
        giornoScelto={eGiorno(giorno) && giorno <= g ? giorno : null}
        preferiti={righe(p.preferiti)}
        recenti={righe(r)}
        grammi={p.porzioni === "grammi"}
        correzione={m ? { id: m.id, bozza: { righe: m.righe, rifinitura: m.rifinitura, slot: m.slot, giorno: m.giorno, ora: m.ora, nome: m.nome, note: m.note, miniatura: m.miniatura } } : undefined}
      />
    </main>
  );
}
