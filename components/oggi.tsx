import Link from "next/link";
import { conArticolo, SLOT, SLOT_NOME, type Slot } from "@/lib/slot";
import type { PastoBreve } from "@/lib/pasti";
import { colorePunteggio } from "@/lib/colore";
import { giudizioPunteggio } from "@/lib/engine";
import { IconaFreccia, IconaPiu } from "./icone";

const GUIDA = [
  ["Cibi", "664 cibi con il loro effetto su ormoni e viso."],
  ["Pasto", "Componi il piatto e salvalo: qui nasce il voto."],
  ["Diario", "Ogni giornata in colazione, pranzo, merenda e cena."],
  ["Analisi", "L’andamento dei tuoi ormoni, settimana per settimana."],
];

/** La giornata a colpo d'occhio: voto, quattro caselle, il prossimo pasto. */
export function Oggi({ data, pasti, prossimo, primaVolta }: { data: string; pasti: PastoBreve[]; prossimo: Slot; primaVolta: boolean }) {
  const voto = pasti.length ? Math.round(pasti.reduce((s, p) => s + p.voto, 0) / pasti.length) : null;
  return (
    <section aria-label="Oggi" className="gruppo">
      <div className="flex min-h-[4.75rem] items-center justify-between gap-4 px-4 pt-4 pb-3">
        <div className="min-w-0">
          <p className="titoletto">{data}</p>
          <h2 className="mt-1.5 text-xl [font-stretch:112%]">
            {primaVolta ? "Comincia dal primo pasto" : voto === null ? "Ancora nessun pasto" : `${giudizioPunteggio(voto)}, ${pasti.length === 1 ? "1 pasto" : `${pasti.length} pasti`}`}
          </h2>
        </div>
        {voto !== null && (
          <p className="cifra text-[2.75rem]" style={{ color: colorePunteggio(voto) }}>
            {voto}
            <span className="sr-only"> su 100, media di oggi</span>
          </p>
        )}
      </div>
      {primaVolta && (
        <p className="px-4 pb-4 text-testo-2">Scegli cosa hai mangiato: l’app stima 10 ormoni e 5 zone del viso, poi trovi tutto nel Diario.</p>
      )}
      <ul className="grid grid-cols-4 border-t border-filo">
        {SLOT.map((s) => {
          const suoi = pasti.filter((p) => p.slot === s);
          const media = suoi.length ? Math.round(suoi.reduce((t, p) => t + p.voto, 0) / suoi.length) : null;
          return (
            <li key={s} className="border-filo not-first:border-l">
              <Link
                href={suoi.length === 1 ? `/diario/${suoi[0].id}` : suoi.length ? "/diario" : `/pasto?slot=${s}`}
                aria-label={suoi.length ? `${SLOT_NOME[s]}, voto ${media}` : `Aggiungi ${conArticolo(s)}`}
                className="grid min-h-[4.25rem] place-items-center content-center gap-1 text-[0.875rem] text-testo-2 transition-colors hover:bg-white/4"
              >
                {media === null ? (
                  <IconaPiu className="size-5 text-testo-3" />
                ) : (
                  <span className="text-lg leading-5 font-bold font-stretch-[112%]" style={{ color: colorePunteggio(media) }}>
                    {media}
                  </span>
                )}
                {SLOT_NOME[s]}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-filo p-3">
        <Link href={`/pasto?slot=${prossimo}`} className="btn btn-pieno w-full">
          Aggiungi {conArticolo(prossimo)}
        </Link>
      </div>
      {primaVolta && (
        <details className="border-t border-filo">
          <summary className="riga font-semibold">
            <span className="flex-1">Com’è fatta l’app</span>
            <IconaFreccia className="freccia size-4" />
          </summary>
          <dl className="grid gap-2.5 px-4 pt-1 pb-4 text-[0.9375rem]">
            {GUIDA.map(([t, d]) => (
              <div key={t} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-2">
                <dt className="font-semibold">{t}</dt>
                <dd className="text-testo-2">{d}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </section>
  );
}
