import type { Metadata } from "next";
import Link from "next/link";
import { IconaAvanti, IconaIndietro, IconaPiu } from "@/components/icone";
import { Punteggio, Voto } from "@/components/punteggio";
import { RigaZona } from "@/components/riga";
import { Settimana } from "@/components/settimana";
import { Avvertenza } from "@/components/testata";
import { GroupedList, ListRow } from "@/components/ui/grouped-list";
import { num } from "@/lib/colore";
import { eGiorno, giornoBreve, meseDi, nomeGiorno, settimana, spostaGiorno } from "@/lib/date";
import { giornate, mediaZone } from "@/lib/medie";
import { oggi, pastiFra } from "@/lib/pasti";
import { SLOT, SLOT_NOME } from "@/lib/slot";
import { richiediUtente } from "@/lib/supabase";
import { ZONE_VISO } from "@/lib/zone";

export const metadata: Metadata = { title: "Diario" };

/** Una giornata alla volta, sempre nelle stesse quattro caselle. */
export default async function Diario({ searchParams }: PageProps<"/diario">) {
  const { giorno } = await searchParams;
  await richiediUtente();
  const adesso = oggi();
  const g = eGiorno(giorno) && giorno <= adesso ? giorno : adesso;
  const giorni = settimana(g);
  const pasti = await pastiFra(giorni[0], giorni[6]);
  const sette = giornate(giorni, pasti);
  const questo = sette.find((x) => x.giorno === g)!;
  const suoi = pasti.filter((p) => p.giorno === g);
  const vicino = nomeGiorno(g);
  const unaDopo = spostaGiorno(g, 7) <= adesso ? spostaGiorno(g, 7) : adesso;

  return (
    <main id="contenuto">
      <header className="pt-5 pb-4 lg:pt-4">
        <h1 className="text-[1.875rem] sm:text-4xl">{giornoBreve(g)}</h1>
        <div className="mt-0.5 flex items-center justify-between gap-4">
          <p className="text-testo-2">{["Oggi", "Ieri"].includes(vicino) ? `${vicino}, ${meseDi(g)}` : meseDi(g).replace(/^./, (c) => c.toUpperCase())}</p>
          <nav aria-label="Settimane" className="flex gap-2">
            <Link href={`/diario?giorno=${spostaGiorno(g, -7)}`} scroll={false} className="tasto" aria-label="Settimana prima">
              <IconaIndietro />
            </Link>
            {spostaGiorno(giorni[6], 1) <= adesso ? (
              <Link href={`/diario?giorno=${unaDopo}`} scroll={false} className="tasto" aria-label="Settimana dopo">
                <IconaAvanti />
              </Link>
            ) : (
              <span className="tasto opacity-35" aria-hidden>
                <IconaAvanti />
              </span>
            )}
          </nav>
        </div>
      </header>

      <Settimana giorni={sette} scelto={g} oggi={adesso} />

      <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
        {questo.voto !== null && (
          <section aria-label="Voto della giornata" className="lg:order-2">
            <div className="lg:sticky lg:top-6 lg:grid lg:gap-7">
              <Punteggio punteggio={questo.voto} testo={`${questo.pasti === 1 ? "1 pasto" : `media di ${questo.pasti} pasti`}, ${num(questo.kcal)} kcal`} />
              <div className="max-lg:hidden">
                <Zone pasti={suoi} />
              </div>
            </div>
          </section>
        )}
        <div className={`grid min-w-0 grid-cols-1 content-start gap-6 ${questo.voto === null ? "lg:col-span-2 lg:grid-cols-2 lg:gap-x-10" : ""}`}>
          {SLOT.map((s) => {
            const l = suoi.filter((p) => p.slot === s);
            return (
              <GroupedList
                key={s}
                titolo={SLOT_NOME[s]}
                accanto={l.length > 0 && <span className="text-[0.9375rem] text-testo-2">{num(l.reduce((t, p) => t + p.kcal, 0))} kcal</span>}
              >
                {l.map((p) => (
                  <ListRow
                    key={p.id}
                    href={`/diario/${p.id}`}
                    prima={
                      p.miniatura && (
                        // eslint-disable-next-line @next/next/no-img-element -- miniatura salvata nel pasto, data URL
                        <img src={p.miniatura} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg object-cover" />
                      )
                    }
                    titolo={p.nome}
                    sotto={p.ora}
                    valore={<Voto punteggio={p.voto} />}
                  />
                ))}
                <li>
                  <Link href={`/pasto?slot=${s}&giorno=${g}`} className={`riga text-testo-2 hover:text-testo ${l.length ? "min-h-12 text-[0.9375rem]" : ""}`}>
                    <IconaPiu className="size-5 shrink-0" />
                    {l.length ? `Aggiungi altro a ${s}` : `Aggiungi ${SLOT_NOME[s]}`}
                  </Link>
                </li>
              </GroupedList>
            );
          })}
        </div>
        {questo.voto !== null && (
          <div className="lg:hidden">
            <Zone pasti={suoi} />
          </div>
        )}
      </div>
      {pasti.length === 0 && (
        <p className="mt-6 px-1 text-testo-2">In questa settimana non c’è ancora niente. Tocca la casella giusta: il pasto torna qui con voto, ormoni e zone del viso.</p>
      )}
      <div className="mt-7">
        <Avvertenza />
      </div>
    </main>
  );
}

const Zone = ({ pasti }: { pasti: Parameters<typeof mediaZone>[0] }) => (
  <GroupedList titolo="Zone del viso, media del giorno">
    {mediaZone(pasti, ZONE_VISO).map((z) => (
      <RigaZona key={z.id} id={z.id} valore={z.valore} />
    ))}
  </GroupedList>
);
