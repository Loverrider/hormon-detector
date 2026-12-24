import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Preferito } from "@/components/preferito";
import { SchedaCibo } from "@/components/scheda-cibo";
import { Testata } from "@/components/testata";
import { PER_ID } from "@/lib/foods";
import { gruppoDi, GRUPPI, nomeCategoria } from "@/lib/gruppi";
import { rigaDaCibo, rigaDaProdotto } from "@/lib/piatto";
import { prodotto } from "@/lib/prodotti";
import { contiene, SENSIBILITA } from "@/lib/sensibilita";
import { profilo, richiediUtente } from "@/lib/supabase";

const trova = cache((id: string) => {
  const cibo = PER_ID.get(id);
  if (cibo) return { cibo, riga: rigaDaCibo(cibo) };
  const p = prodotto(id);
  return p ? { cibo: null, riga: rigaDaProdotto(p) } : null;
});

export async function generateMetadata({ params }: PageProps<"/cibi/[id]">): Promise<Metadata> {
  return { title: trova((await params).id)?.riga.nome ?? "Cibo" };
}

export default async function Cibo({ params }: PageProps<"/cibi/[id]">) {
  const { id } = await params;
  await richiediUtente();
  const x = trova(id);
  if (!x) notFound();
  const p = await profilo();
  const gruppo = x.cibo ? gruppoDi(x.cibo.categoria) : null;
  const avvisi = x.cibo ? contiene(x.cibo, p.sensibilita) : [];
  const ingredienti = x.cibo?.ingredienti ?? [];
  return (
    <main id="contenuto">
      <Testata
        titolo={x.riga.nome}
        sotto={[nomeCategoria(x.riga.categoria), x.cibo?.regione].filter(Boolean).join(", ")}
        indietro={gruppo ? { href: `/cibi/gruppo/${gruppo}`, nome: GRUPPI[gruppo].nome } : { href: "/cibi", nome: "Cibi" }}
      >
        <Preferito id={id} nome={x.riga.nome} dentro={p.preferiti.includes(id)} />
      </Testata>
      <SchedaCibo riga={x.riga} taratura={{ sesso: p.sesso, zone: p.zone, eta: p.eta }} esatti={p.porzioni === "grammi"}>
        {avvisi.length > 0 && (
          <p className="rounded-xl bg-occhio/12 px-3.5 py-2.5 text-[0.9375rem] leading-snug text-[#ffc49c]">
            Di solito contiene {avvisi.map((s) => SENSIBILITA[s].toLowerCase()).join(", ")}. Controlla sempre l’etichetta.
          </p>
        )}
        {ingredienti.length > 0 && (
          <p className="text-[0.9375rem] leading-snug text-testo-2">
            <span className="font-semibold text-testo">Dentro:</span> {ingredienti.map((n, i) => (i ? n.toLowerCase() : n)).join(", ")}.
          </p>
        )}
      </SchedaCibo>
    </main>
  );
}
