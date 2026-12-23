import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { Elimina } from "@/components/elimina";
import { Risultato } from "@/components/risultato";
import { num } from "@/lib/colore";
import { giorno, nomeGiorno, ora } from "@/lib/date";
import { MOMENTO_LABEL, sanitize } from "@/lib/nutrients";
import { db, type Pasto, profilo } from "@/lib/supabase";

const FONTE: Record<Pasto["fonte"], string> = {
  ai: "Alimenti e quantità stimati dall’AI",
  archivio: "Alimenti riconosciuti dall’archivio, con porzioni medie dove non hai scritto i grammi",
  manuale: "Calcolato solo dalle quantità che hai inserito",
};
const SICUREZZA = { alta: "stima affidabile", media: "stima discreta", bassa: "stima incerta: controlla i grammi" };

const leggi = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null;
  const { data } = await (await db()).from("hd_meals").select("*").eq("id", id).maybeSingle<Pasto>();
  return data;
});

export async function generateMetadata({ params }: PageProps<"/app/pasto/[id]">): Promise<Metadata> {
  return { title: (await leggi((await params).id))?.nome ?? "Pasto" };
}

export default async function PaginaPasto({ params }: PageProps<"/app/pasto/[id]">) {
  const { id } = await params;
  const [p, prof] = await Promise.all([leggi(id), profilo()]);
  if (!p) notFound();
  const quando = new Date(p.created_at);
  const { commento, consigli, sicurezza } = p.note;

  return (
    <main>
      <Risultato
        // Dopo una correzione l'id resta lo stesso: la chiave fa ripartire il simulatore dai valori nuovi.
        key={JSON.stringify(p.nutrienti)}
        nome={p.nome}
        meta={`${MOMENTO_LABEL[p.momento]}, ${nomeGiorno(giorno(quando)).toLowerCase()} alle ${ora(quando)}`}
        immagine={p.miniatura}
        nutrienti={sanitize(p.nutrienti)}
        momento={p.momento}
        sesso={prof.sesso}
        obiettivi={prof.obiettivi}
        extra={
          <section className="vetro p-5 sm:p-8 lg:p-10">
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
              {(commento || consigli?.length) && (
                <div>
                  <h2 className="text-2xl sm:text-3xl">Su questo piatto</h2>
                  {commento && <p className="mt-4">{commento}</p>}
                  {consigli && consigli.length > 0 && (
                    <ul className="mt-4 grid list-disc gap-2 pl-5 text-testo-2 marker:text-testo-3">
                      {consigli.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <div>
                <h2 className="text-2xl sm:text-3xl">Cosa ho contato</h2>
                <p className="mt-2 text-testo-2">
                  {FONTE[p.fonte]}
                  {sicurezza && `, ${SICUREZZA[sicurezza]}`}.
                </p>
                {p.alimenti.length > 0 && (
                  <ul className="mt-4 divide-y divide-white/[0.07]">
                    {p.alimenti.map((a, i) => (
                      <li key={i} className="flex justify-between gap-4 py-2">
                        <span>{a.nome}</span>
                        <span className="tabular-nums">{num(a.grammi)} g</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/app?correggi=${p.id}`} className="btn btn-vetro">
                    Correggi
                  </Link>
                  <Elimina id={p.id} />
                </div>
              </div>
            </div>
          </section>
        }
      />
    </main>
  );
}
