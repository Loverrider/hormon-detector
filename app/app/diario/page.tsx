import type { Metadata } from "next";
import Link from "next/link";
import { Luce } from "@/components/ambiente";
import { Barra } from "@/components/barre";
import { GraficoDiario } from "@/components/grafico-diario";
import { type PastoBreve, RighePasti } from "@/components/righe-pasti";
import { daPunteggio } from "@/lib/colore";
import { AREA_ORDER, AREAS, HORMONE_ORDER, HORMONES } from "@/lib/content";
import { giorno, nomeGiorno, ultimiGiorni } from "@/lib/date";
import { analizza, giudizio } from "@/lib/engine";
import { db, type Pasto, profilo } from "@/lib/supabase";

export const metadata: Metadata = { title: "Diario" };

const PER_PAGINA = 40;
const media = (l: number[]) => (l.length ? Math.round(l.reduce((s, x) => s + x, 0) / l.length) : 0);

export default async function Diario({ searchParams }: PageProps<"/app/diario">) {
  const pagina = Math.max(1, Math.floor(Number((await searchParams).pagina)) || 1);
  const supabase = await db();
  const giorni = ultimiGiorni(14);
  const [{ data: pasti, count }, { data: recenti }, p] = await Promise.all([
    supabase
      .from("hd_meals")
      .select("id, created_at, nome, momento, nutrienti, miniatura", { count: "exact" })
      .order("created_at", { ascending: false })
      .range((pagina - 1) * PER_PAGINA, pagina * PER_PAGINA - 1)
      .overrideTypes<PastoBreve[], { merge: false }>(),
    supabase
      .from("hd_meals")
      .select("created_at, momento, nutrienti")
      // Un giorno di margine: il confine vero lo decide il fuso di Roma.
      .gte("created_at", `${ultimiGiorni(15)[0]}T00:00:00Z`)
      .order("created_at", { ascending: false })
      .limit(500)
      .overrideTypes<Pick<Pasto, "created_at" | "momento" | "nutrienti">[], { merge: false }>(),
    profilo(),
  ]);

  if (!pasti?.length && pagina === 1) {
    return (
      <main className="entra mx-auto grid min-h-[60vh] max-w-4xl place-items-center text-center">
        <div>
          <h1 className="text-4xl sm:text-5xl">Il diario è vuoto</h1>
          <p className="mx-auto mt-3 max-w-md text-lg text-testo-2">
            Analizza il primo pasto: qui vedrai l’andamento dei giorni e gli ormoni che si muovono di più.
          </p>
          <Link href="/app" className="btn btn-pieno mt-7">
            Analizza un pasto
          </Link>
        </div>
      </main>
    );
  }

  const analisi = (recenti ?? []).map((m) => ({
    giorno: giorno(new Date(m.created_at)),
    kcal: m.nutrienti.kcal,
    a: analizza(m.nutrienti, m.momento, p.sesso, p.obiettivi),
  }));
  const perGiorno = giorni.map((g) => {
    const l = analisi.filter((x) => x.giorno === g);
    return {
      giorno: g,
      nome: nomeGiorno(g),
      corto: String(Number(g.slice(8))),
      pasti: l.length,
      kcal: l.reduce((s, x) => s + x.kcal, 0),
      punteggio: l.length ? media(l.map((x) => x.a.punteggio)) : null,
    };
  });

  const settimana = analisi.filter((x) => giorni.slice(-7).includes(x.giorno));
  const ormoni = HORMONE_ORDER.map((id) => ({
    nome: HORMONES[id].nome,
    valore: media(settimana.map((x) => x.a.ormoni.find((o) => o.id === id)!.valore)),
  })).sort((a, b) => a.valore - b.valore);
  const aree = AREA_ORDER.map((id) => ({
    nome: AREAS[id].nome,
    valore: media(settimana.map((x) => x.a.aree.find((o) => o.id === id)!.valore)),
  })).sort((a, b) => a.valore - b.valore);

  // Giorni registrati per intero ma con pochissima energia: qui il look peggiora, non migliora.
  const pocaEnergia = perGiorno.slice(-7).filter((g) => g.pasti >= 3 && g.kcal < 1200).length >= 2;

  const gruppi = new Map<string, PastoBreve[]>();
  for (const m of pasti ?? []) {
    const g = giorno(new Date(m.created_at));
    gruppi.set(g, [...(gruppi.get(g) ?? []), m]);
  }
  const altre = (count ?? 0) > pagina * PER_PAGINA;

  return (
    <main className="entra grid gap-6 pt-4 sm:pt-8">
      {settimana.length > 0 && <Luce valore={daPunteggio(media(settimana.map((x) => x.a.punteggio)))} />}
      <h1 className="mb-2 text-4xl sm:text-5xl">Diario</h1>

      {pagina === 1 && perGiorno.filter((g) => g.pasti).length > 1 && (
        <section className="vetro p-5 sm:p-8">
          <h2 className="mb-3 text-2xl">Ultimi 14 giorni</h2>
          <GraficoDiario giorni={perGiorno} />
        </section>
      )}

      {pagina === 1 && pocaEnergia && (
        <section className="vetro p-5 sm:p-8">
          <h2 className="text-2xl">Stai mangiando abbastanza?</h2>
          <p className="mt-3 max-w-3xl">
            In più giorni di questa settimana i pasti registrati danno poca energia. Se il diario è completo, attenzione:
            con troppo poco cibo scendono testosterone e T3, i capelli si indeboliscono e i muscoli non crescono. Se il
            rapporto con il cibo ti pesa, parlarne con un medico o con una persona di fiducia aiuta.
          </p>
        </section>
      )}

      {pagina === 1 && settimana.length > 0 && (
        <section className="vetro grid gap-10 p-5 sm:p-8 lg:grid-cols-2 lg:gap-14">
          {[
            { titolo: "Ormoni, media di 7 giorni", righe: ormoni },
            { titolo: "Aspetto, media di 7 giorni", righe: aree },
          ].map(({ titolo, righe }) => (
            <div key={titolo}>
              <h2 className="text-2xl">{titolo}</h2>
              <ul className="mt-4 grid gap-4">
                {righe.map((r) => (
                  <li key={r.nome} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
                    <span>{r.nome}</span>
                    <span className="text-testo-2">{giudizio(r.valore)}</span>
                    <span className="col-span-2">
                      <Barra valore={r.valore} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      <section className="mt-4 grid gap-8">
        {[...gruppi].map(([g, l]) => (
          <div key={g}>
            <h2 className="mb-1 text-xl">{nomeGiorno(g)}</h2>
            <RighePasti pasti={l} profilo={p} />
          </div>
        ))}
        {!pasti?.length && <p className="text-testo-2">Non ci sono altri pasti.</p>}
      </section>

      {(altre || pagina > 1) && (
        <nav aria-label="Pagine del diario" className="flex gap-3">
          {pagina > 1 && (
            <Link href={`/app/diario?pagina=${pagina - 1}`} className="btn btn-vetro">
              Più recenti
            </Link>
          )}
          {altre && (
            <Link href={`/app/diario?pagina=${pagina + 1}`} className="btn btn-vetro">
              Più vecchi
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
