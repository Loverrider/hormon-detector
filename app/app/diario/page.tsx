import type { Metadata } from "next";
import Link from "next/link";
import { GraficoDiario } from "@/components/grafico-diario";
import { type PastoBreve, RighePasti } from "@/components/righe-pasti";
import { Riga, RigaOrmone, Righe } from "@/components/riga";
import { conSegno } from "@/lib/colore";
import { AREA_ORDER, AREAS, HORMONE_ORDER, HORMONES, testoArea } from "@/lib/content";
import { giorno, nomeGiorno, ultimiGiorni } from "@/lib/date";
import { analizza, giudizioPunteggio, type HormoneResult } from "@/lib/engine";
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
      <main id="contenuto" className="pt-2 sm:pt-4">
        <h1 className="text-4xl sm:text-5xl">Il diario è vuoto</h1>
        <p className="mt-4 max-w-md text-lg text-testo-2">
          Ogni pasto che analizzi finisce qui, con il voto e l’andamento di 14 giorni.
        </p>
        <Link href="/app" className="btn btn-pieno mt-7">
          Analizza un pasto
        </Link>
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
      lettera: "DLMMGVS"[new Date(`${g}T12:00:00Z`).getUTCDay()],
      pasti: l.length,
      kcal: l.reduce((s, x) => s + x.kcal, 0),
      punteggio: l.length ? media(l.map((x) => x.a.punteggio)) : null,
    };
  });

  const settimana = analisi.filter((x) => giorni.slice(-7).includes(x.giorno));
  const precedente = analisi.filter((x) => giorni.slice(0, 7).includes(x.giorno));
  const voto = media(settimana.map((x) => x.a.punteggio));
  const scarto = voto - media(precedente.map((x) => x.a.punteggio));
  const livello = (v: number, id: HormoneResult["id"]): HormoneResult["livello"] =>
    Math.abs(v) < 12 ? "stabile" : id === "igf1" || v * HORMONES[id].verso > 0 ? "su" : "giu";
  // Solo quello che si è mosso davvero, al massimo tre per lato.
  const mossi = HORMONE_ORDER.map((id) => {
    const valore = media(settimana.map((x) => x.a.ormoni.find((o) => o.id === id)!.valore));
    return { id, valore, livello: livello(valore, id) };
  })
    .filter((o) => o.livello !== "stabile")
    .sort((a, b) => a.valore - b.valore);
  const ormoni = [...mossi.filter((o) => o.valore < 0).slice(0, 3), ...mossi.filter((o) => o.valore > 0).slice(-3).reverse()];
  const aree = AREA_ORDER.map((id) => ({
    id,
    valore: media(settimana.map((x) => x.a.aree.find((o) => o.id === id)!.valore)),
  }));

  // Giorni registrati per intero ma con pochissima energia: qui il look peggiora, non migliora.
  const pocaEnergia = perGiorno.slice(-7).filter((g) => g.pasti >= 3 && g.kcal < 1200).length >= 2;

  const gruppi = new Map<string, PastoBreve[]>();
  for (const m of pasti ?? []) {
    const g = giorno(new Date(m.created_at));
    gruppi.set(g, [...(gruppi.get(g) ?? []), m]);
  }
  const altre = (count ?? 0) > pagina * PER_PAGINA;

  return (
    <main id="contenuto" className="grid grid-cols-1 gap-14 pt-2 sm:pt-4">
      <div className="-mb-7 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h1 className="text-4xl sm:text-5xl">Diario</h1>
        {pagina === 1 && settimana.length > 0 && (
          <p className="flex items-end gap-4">
            <span className="cifra text-7xl tabular-nums sm:text-8xl">{voto}</span>
            <span className="leading-snug">
              <span className="block text-lg font-bold font-stretch-[118%]">{giudizioPunteggio(voto)}</span>
              <span className="block text-testo-2">Media degli ultimi 7 giorni</span>
              {precedente.length > 0 && (
                <span className="block text-testo-2">
                  {scarto === 0 ? "Uguale ai 7 giorni prima" : `${conSegno(scarto)} sui 7 giorni prima`}
                </span>
              )}
            </span>
          </p>
        )}
      </div>

      {pagina === 1 && (
        <section>
          <h2 className="sr-only">Ultimi 14 giorni</h2>
          <GraficoDiario giorni={perGiorno} />
        </section>
      )}

      {pagina === 1 && pocaEnergia && (
        <section>
          <h2 className="text-3xl sm:text-4xl">Stai mangiando abbastanza?</h2>
          <p className="mt-3 max-w-2xl">
            I pasti di questa settimana danno poca energia. Così scendono testosterone e T3, e i muscoli non crescono.
            Se il rapporto con il cibo ti pesa, parlane con un medico o con una persona di fiducia.
          </p>
        </section>
      )}

      {pagina === 1 && settimana.length > 0 && (
        <section>
          <h2 className="mb-4 text-3xl sm:text-4xl">Questa settimana</h2>
          <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2">
            <div>
              <h3 className="mb-1 text-lg text-testo-2">Ormoni che si sono mossi di più</h3>
              {ormoni.length === 0 && <p>Quasi fermi.</p>}
              <Righe>
                {ormoni.map((o) => (
                  <RigaOrmone key={o.id} o={o} />
                ))}
              </Righe>
            </div>
            <div>
              <h3 className="mb-1 text-lg text-testo-2">Aspetto</h3>
              <Righe>
                {aree.map((a) => (
                  <Riga key={a.id} valore={a.valore} nome={AREAS[a.id].nome} testo={testoArea(a.id, a.valore)} />
                ))}
              </Righe>
            </div>
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 gap-8">
        {[...gruppi].map(([g, l]) => (
          <div key={g}>
            <h2 className="mb-1 text-2xl sm:text-3xl">{nomeGiorno(g)}</h2>
            <RighePasti pasti={l} profilo={p} />
          </div>
        ))}
        {!pasti?.length && <p className="text-testo-2">Non ci sono altri pasti.</p>}
      </section>

      {(altre || pagina > 1) && (
        <nav aria-label="Pagine del diario" className="flex gap-3">
          {pagina > 1 && (
            <Link href={`/app/diario?pagina=${pagina - 1}`} className="btn btn-piano">
              Più recenti
            </Link>
          )}
          {altre && (
            <Link href={`/app/diario?pagina=${pagina + 1}`} className="btn btn-piano">
              Più vecchi
            </Link>
          )}
        </nav>
      )}
      <p className="text-[0.9375rem] text-testo-3">
        Stime da studi pubblicati, non misure né consigli medici.
      </p>
    </main>
  );
}
