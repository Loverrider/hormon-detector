import type { Metadata } from "next";
import { CercaCibi } from "@/components/cerca-cibi";
import { Oggi } from "@/components/oggi";
import { Avvertenza, Testata } from "@/components/testata";
import { GroupedList, ListRow } from "@/components/ui/grouped-list";
import { nomeGiorno, ora, spostaGiorno } from "@/lib/date";
import { FOODS } from "@/lib/foods";
import { cibiDi, type Gruppo, GRUPPI } from "@/lib/gruppi";
import { conteggi, oggi, pastiFra } from "@/lib/pasti";
import { N_PRODOTTI } from "@/lib/prodotti";
import { SLOT, slotDaOra } from "@/lib/slot";
import { profilo, richiediUtente } from "@/lib/supabase";

export const metadata: Metadata = { title: "Cibi" };

export default async function PaginaCibi() {
  await richiediUtente();
  const g = oggi();
  const [p, pasti, n] = await Promise.all([profilo(), pastiFra(g, g), conteggi()]);
  // Il prossimo pasto: la casella di quest'ora, o la prima ancora vuota dopo.
  const adesso = SLOT.indexOf(slotDaOra(Number(ora(new Date()).slice(0, 2))));
  const vuota = [...SLOT.slice(adesso), ...SLOT].find((s) => !pasti.some((x) => x.slot === s)) ?? SLOT[adesso];
  // nomeGiorno() dice "Oggi" per oggi: per la data intera si parte da un giorno lontano nello stesso formato.
  const data = nomeGiorno(g) === "Oggi" ? `Oggi, ${new Intl.DateTimeFormat("it-IT", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${spostaGiorno(g, 0)}T12:00:00Z`))}` : nomeGiorno(g);
  return (
    <main id="contenuto">
      <Testata titolo={p.nome ? `Ciao, ${p.nome}` : "Cibi"} />
      <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:self-start">
          <Oggi data={data} pasti={pasti} prossimo={vuota} primaVolta={n.pasti === 0} />
        </div>
        <div className="min-w-0">
          <CercaCibi taratura={{ sesso: p.sesso, zone: p.zone, eta: p.eta }} quanti={FOODS.length} totProdotti={N_PRODOTTI}>
            <GroupedList titolo="Sfoglia per gruppo">
              {(Object.keys(GRUPPI) as Gruppo[]).map((k) => (
                <ListRow key={k} href={`/cibi/gruppo/${k}`} titolo={GRUPPI[k].nome} sotto={GRUPPI[k].esempi} valore={cibiDi(k).length} />
              ))}
            </GroupedList>
            <GroupedList titolo="Scorciatoie">
              <ListRow href="/cibi/gruppo/voti-bassi" titolo="Voti più bassi" sotto="I cibi che pesano di più su viso e ormoni" />
              <ListRow href="/cibi/gruppo/voti-alti" titolo="Voti più alti" sotto="Quelli da tenere in dispensa" />
              <ListRow href="/cibi/gruppo/preferiti" titolo="Preferiti" sotto="Segnati con la stella" valore={p.preferiti.length} />
            </GroupedList>
            <Avvertenza />
          </CercaCibi>
        </div>
      </div>
    </main>
  );
}
