import type { Metadata } from "next";
import Link from "next/link";
import { Andamento } from "@/components/andamento";
import { Punteggio } from "@/components/punteggio";
import { perPeso, RigaOrmone } from "@/components/riga";
import { Avvertenza, Testata } from "@/components/testata";
import { GroupedList, ListRow } from "@/components/ui/grouped-list";
import { ZoneVolto } from "@/components/zone-volto";
import { conSegno } from "@/lib/colore";
import { HORMONE_ORDER, HORMONES } from "@/lib/content";
import { ultimiGiorni } from "@/lib/date";
import { giornate, media, mediaOrmoni, mediaZone, pocaEnergia } from "@/lib/medie";
import { pastiFra } from "@/lib/pasti";
import { richiediUtente } from "@/lib/supabase";
import { ZONE_VISO } from "@/lib/zone";

export const metadata: Metadata = { title: "Analisi" };

const PERIODI = [7, 30] as const;

/** Le medie di tutti i pasti del periodo: voto, viso e dieci ormoni. */
export default async function PaginaAnalisi({ searchParams }: PageProps<"/analisi">) {
  const { giorni: scelti } = await searchParams;
  await richiediUtente();
  const quanti = scelti === "30" ? 30 : 7;
  // Si legge il doppio dei giorni: la seconda metà serve al confronto.
  const tutti = ultimiGiorni(quanti * 2);
  const letti = await pastiFra(tutti[0], tutti.at(-1)!);
  const giorni = tutti.slice(-quanti);
  const pasti = letti.filter((p) => p.giorno >= giorni[0]);
  const prima = letti.filter((p) => p.giorno < giorni[0]);
  const voto = media(pasti.map((p) => p.voto));
  const votoPrima = media(prima.map((p) => p.voto));
  const serie = giornate(giorni, pasti);
  const conPasti = serie.filter((g) => g.pasti > 0).length;

  const periodo = (
    <nav aria-label="Periodo" className="segmenti">
      {PERIODI.map((g) => (
        <Link key={g} href={g === 7 ? "/analisi" : `/analisi?giorni=${g}`} replace scroll={false} className="segmento" aria-current={g === quanti ? "page" : undefined}>
          {g} giorni
        </Link>
      ))}
    </nav>
  );

  if (voto === null) {
    return (
      <main id="contenuto">
        <Testata titolo="Analisi" />
        <div className="grid grid-cols-1 gap-x-10 gap-y-7 lg:grid-cols-[23rem_minmax(0,1fr)]">
          <div className="grid content-start gap-6 lg:sticky lg:top-6 lg:self-start">
            {periodo}
            <section className="gruppo p-4">
              <h2 className="text-xl">Nessun pasto in {quanti} giorni</h2>
              <p className="mt-1.5 text-testo-2">Salvane uno: qui trovi il voto giorno per giorno, le zone del viso e quali ormoni si muovono.</p>
              <Link href="/pasto" className="btn btn-pieno mt-4 w-full">
                Aggiungi un pasto
              </Link>
            </section>
          </div>
          <GroupedList titolo="I 10 ormoni che stimiamo">
            {HORMONE_ORDER.map((id) => (
              <ListRow key={id} href={`/analisi/${id}`} titolo={HORMONES[id].nome} sotto={HORMONES[id].breve} />
            ))}
          </GroupedList>
        </div>
      </main>
    );
  }

  const scarto = votoPrima === null ? null : voto - votoPrima;
  return (
    <main id="contenuto">
      <Testata titolo="Analisi" sotto={`${pasti.length === 1 ? "1 pasto" : `${pasti.length} pasti`} in ${conPasti === 1 ? "1 giorno" : `${conPasti} giorni`}`} />
      <div className="grid grid-cols-1 gap-x-10 gap-y-7 lg:grid-cols-2">
        <div className="grid content-start gap-6">
          {periodo}
          <Punteggio
            punteggio={voto}
            testo={scarto === null ? `media di ${quanti} giorni` : scarto === 0 ? `come i ${quanti} giorni prima` : `${conSegno(scarto)} sui ${quanti} giorni prima`}
          />
        </div>
        <section aria-label="Andamento">
          <Andamento key={quanti} giorni={serie} />
        </section>
        {pocaEnergia(serie.slice(-7)) && (
          <section className="rounded-2xl bg-occhio/12 p-4 lg:col-span-2">
            <h2 className="text-lg">Stai mangiando abbastanza?</h2>
            <p className="mt-1.5 max-w-[62ch] text-testo-2">
              I pasti di questa settimana danno poca energia. Così scendono testosterone e T3, e i muscoli non crescono. Se il rapporto con il cibo ti pesa, parlane con un medico o con una
              persona di fiducia.
            </p>
          </section>
        )}
        <ZoneVolto titolo="Zone del viso, media" zone={mediaZone(pasti, ZONE_VISO)} />
        <GroupedList titolo="Ormoni, dal più mosso">
          {perPeso(mediaOrmoni(pasti)).map((o) => (
            <RigaOrmone key={o.id} o={o} href={`/analisi/${o.id}`} />
          ))}
        </GroupedList>
      </div>
      <div className="mt-7">
        <Avvertenza />
      </div>
    </main>
  );
}
