import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Misura, RigaOrmone, Segno } from "@/components/riga";
import { Avvertenza, Testata } from "@/components/testata";
import { GroupedList, ListRow } from "@/components/ui/grouped-list";
import { classifica } from "@/lib/classifica";
import { HORMONE_ORDER, HORMONES, PROVA_LABEL } from "@/lib/content";
import { nomeGiorno, ultimiGiorni } from "@/lib/date";
import type { HormoneId } from "@/lib/engine";
import { mediaOrmoni } from "@/lib/medie";
import { pastiFra } from "@/lib/pasti";
import { SLOT_NOME } from "@/lib/slot";
import { richiediUtente } from "@/lib/supabase";

const quale = (x: string): HormoneId | undefined => HORMONE_ORDER.find((id) => id === x);

export async function generateMetadata({ params }: PageProps<"/analisi/[ormone]">): Promise<Metadata> {
  const id = quale((await params).ormone);
  return { title: id ? HORMONES[id].nome : "Ormone" };
}

/** Un ormone: com'è messo il tuo, quali pasti l'hanno mosso, quali cibi lo muovono, cosa dicono gli studi. */
export default async function PaginaOrmone({ params }: PageProps<"/analisi/[ormone]">) {
  const id = quale((await params).ormone);
  await richiediUtente();
  if (!id) notFound();
  const h = HORMONES[id];
  const giorni = ultimiGiorni(30);
  const pasti = await pastiFra(giorni[0], giorni[29]);
  const tuo = mediaOrmoni(pasti).find((o) => o.id === id)!;
  const mossi = pasti
    .map((p) => ({ p, valore: p.analisi.ormoni.find((o) => o.id === id)?.valore ?? 0 }))
    .filter((x) => Math.abs(x.valore) >= 12)
    .sort((a, b) => Math.abs(b.valore) - Math.abs(a.valore))
    // Lo stesso piatto mangiato tre volte conta una riga sola.
    .filter((x, i, l) => l.findIndex((y) => y.p.nome === x.p.nome) === i)
    .slice(0, 5);
  const posti = classifica()[id];
  const versi = [
    { ...h.su, forma: "su", posti: posti.su, valore: h.verso * 50 },
    { ...h.giu, forma: "giu", posti: posti.giu, valore: h.verso * -50 },
  ] as const;

  return (
    <main id="contenuto">
      <Testata titolo={h.nome} sotto={h.breve} indietro={{ href: "/analisi", nome: "Analisi" }} />
      <div className="grid grid-cols-1 gap-x-10 gap-y-7 lg:grid-cols-[23rem_minmax(0,1fr)]">
        <div className="grid min-w-0 grid-cols-1 content-start gap-6">
          <GroupedList titolo="Il tuo, ultimi 30 giorni" nota={pasti.length === 0 ? "Salva un pasto: qui vedi come si muove il tuo." : undefined}>
            {pasti.length > 0 ? <RigaOrmone o={tuo} /> : <ListRow titolo="Nessun pasto" sotto="Ancora niente da misurare" href="/pasto" />}
          </GroupedList>
          {mossi.length > 0 && (
            <GroupedList titolo="I pasti che l’hanno mosso di più">
              {mossi.map(({ p, valore }) => (
                <ListRow
                  key={p.id}
                  href={`/diario/${p.id}`}
                  titolo={p.nome}
                  sotto={`${SLOT_NOME[p.slot]}, ${nomeGiorno(p.giorno).toLowerCase()}`}
                  valore={<Misura valore={valore} className="w-10 max-[22rem]:hidden" />}
                />
              ))}
            </GroupedList>
          )}
          <section>
            <h2 className="titoletto px-1 pb-2">Cosa fa</h2>
            <div className="gruppo grid gap-3 p-4">
              <p>{h.spiega}</p>
              <dl className="grid gap-1.5 text-[0.9375rem]">
                <div className="flex gap-2">
                  <dt className="w-20 shrink-0 font-semibold text-pos">A favore</dt>
                  <dd className="text-testo-2">{h.effetti.bene}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-20 shrink-0 font-semibold text-[#ff7a72]">Contro</dt>
                  <dd className="text-testo-2">{h.effetti.male}</dd>
                </div>
              </dl>
              {h.mito && (
                <p className="border-t border-filo pt-3">
                  <span className="font-semibold">«{h.mito.falso}»</span> È falso. {h.mito.vero}
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="grid min-w-0 grid-cols-1 content-start gap-7">
          {versi.map((v) => (
            <GroupedList
              key={v.forma}
              titolo={
                <span className="flex items-center gap-1.5">
                  <Segno forma={v.forma} valore={v.valore} className="size-4" />
                  {v.titolo}
                </span>
              }
              come="div"
            >
              <ul className="[&>li+li]:border-t [&>li+li]:border-filo">
                {v.cibi.map((c) => (
                  <ListRow key={c.nome} titolo={c.nome} sotto={c.perche && c.perche.charAt(0).toUpperCase() + c.perche.slice(1)} />
                ))}
              </ul>
              {v.posti.length > 0 && (
                <>
                  <h3 className="border-t border-filo px-4 pt-4 pb-1 text-[0.9375rem] font-medium text-testo-2">I più forti in una porzione</h3>
                  <ul className="[&>li+li]:border-t [&>li+li]:border-filo">
                    {v.posti.map((p) => (
                      <ListRow key={p.id} href={`/cibi/${p.id}`} titolo={p.nome} sotto={`${p.grammi} g`} valore={<Misura valore={p.valore} className="w-14 max-[22rem]:hidden sm:w-24" />} />
                    ))}
                  </ul>
                </>
              )}
            </GroupedList>
          ))}
          <GroupedList titolo={PROVA_LABEL[h.prova]} come="div">
            <p className="px-4 pt-3.5 text-testo-2">{h.nota}</p>
            <ul className="px-4 pt-1 pb-2">
              {h.fonti.map((f) => (
                <li key={f.url}>
                  <a href={f.url} target="_blank" rel="noreferrer" className="rimando">
                    {f.titolo}
                  </a>
                </li>
              ))}
            </ul>
          </GroupedList>
          <Avvertenza />
        </div>
      </div>
    </main>
  );
}
