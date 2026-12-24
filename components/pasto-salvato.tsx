"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { eliminaPasto } from "@/app/actions";
import { avvisa } from "@/lib/avvisi";
import type { Taratura } from "@/lib/cibo";
import { num } from "@/lib/colore";
import { analizza, suggerimenti } from "@/lib/engine";
import type { PastoIntero } from "@/lib/pasti";
import { daInviare, misuraDi } from "@/lib/piatto";
import { momentoDi } from "@/lib/slot";
import { Cambia } from "./cambia";
import { IconaSpunta } from "./icone";
import { Nutrienti } from "./nutrienti";
import { Punteggio } from "./punteggio";
import { Cause, perPeso, RigaOrmone } from "./riga";
import { Avvertenza } from "./testata";
import { Button } from "./ui/button";
import { GroupedList, ListRow } from "./ui/grouped-list";
import { ZoneVolto } from "./zone-volto";

/** Il risultato di un pasto. I numeri sono quelli salvati; il motore ricalcola solo quando provi una modifica. */
export function PastoSalvato({ m, taratura, nuovo }: { m: PastoIntero; taratura: Taratura; nuovo: boolean }) {
  const router = useRouter();
  const [elimina, avvia] = useTransition();
  const [n, setN] = useState(m.nutrienti);
  const prova = n !== m.nutrienti;
  const { sesso, zone, eta } = taratura;
  const momento = momentoDi(m.slot, m.ora);
  const a = useMemo(() => (prova ? analizza(n, momento, sesso, zone, eta) : m.analisi), [prova, n, momento, sesso, zone, eta, m.analisi]);
  const sugg = useMemo(() => suggerimenti(m.nutrienti, momento, sesso, zone, eta), [m.nutrienti, momento, sesso, zone, eta]);
  const diario = `/diario?giorno=${m.giorno}`;

  async function rimetti() {
    const res = await fetch("/api/pasti", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slot: m.slot, giorno: m.giorno, ora: m.ora, voci: m.righe.map(daInviare), rifinitura: m.rifinitura, nome: m.nome, note: m.note, miniatura: m.miniatura }),
    }).catch(() => null);
    if (res?.ok) router.refresh();
    else avvisa("Il pasto non è tornato nel diario. Riprova quando c’è rete.", { errore: true });
  }
  const togli = () =>
    avvia(async () => {
      const r = await eliminaPasto(m.id).catch(() => ({ errore: "Connessione assente. Il pasto è ancora nel diario." }));
      if (r && "errore" in r && r.errore) return avvisa(r.errore, { errore: true });
      router.replace(diario);
      avvisa("Pasto eliminato.", { azione: { nome: "Annulla", fai: () => void rimetti() } });
    });

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-7 lg:grid-cols-[23rem_minmax(0,1fr)]">
      <div className="grid min-w-0 grid-cols-1 content-start gap-6 lg:sticky lg:top-6 lg:self-start">
        {nuovo && (
          <p role="status" className="flex items-center gap-2.5 rounded-xl bg-pos/12 px-3.5 py-2.5 leading-snug text-[#7fe6cb]">
            <IconaSpunta className="size-5 shrink-0" />
            Salvato nel diario, a {m.slot}.
          </p>
        )}
        <Punteggio punteggio={a.punteggio} testo={prova ? "con la prova" : "su 100"} />
        {m.note.commento && <p className="text-testo-2">{m.note.commento}</p>}
        <div className="grid grid-cols-2 gap-2.5">
          {nuovo && (
            <Link href={diario} replace className="btn btn-pieno col-span-2">
              Apri il diario
            </Link>
          )}
          <Link href={`/pasto?correggi=${m.id}`} className="btn btn-piano">
            Correggi
          </Link>
          <Button stile="critico" attesa={elimina} onClick={togli}>
            Elimina
          </Button>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-7">
        <ZoneVolto zone={a.aree} dettaglio={(z) => <Cause cause={z.cause} />} />
        <Cambia originale={m.nutrienti} n={n} setN={setN} sugg={sugg} prima={m.voto} dopo={a.punteggio} />
        <GroupedList titolo="Ormoni, dal più mosso">
          {perPeso(a.ormoni).map((o) => (
            <RigaOrmone key={o.id} o={o}>
              <Cause cause={o.cause} />
              <Link href={`/analisi/${o.id}`} className="rimando mt-1.5">
                Cibi e studi su questo ormone
              </Link>
            </RigaOrmone>
          ))}
        </GroupedList>
        <GroupedList titolo="Nel piatto">
          {m.righe.map((r) => (
            <ListRow key={r.chiave} titolo={r.nome} sotto={r.id ? undefined : "Valori stimati dall’AI"} valore={[misuraDi(r), `${num(r.grammi, 1)} g`].filter(Boolean).join(", ")} href={r.id ? `/cibi/${r.id}` : undefined} />
          ))}
          {m.righe.length === 0 && <ListRow titolo="Grammi inseriti a mano" />}
        </GroupedList>
        <Nutrienti n={n} />
        {(m.note.consigli?.length ?? 0) > 0 && (
          <GroupedList titolo="Note della lettura AI">
            {m.note.consigli!.map((c) => (
              <li key={c} className="px-4 py-3 text-testo-2">
                {c}
              </li>
            ))}
          </GroupedList>
        )}
        <Avvertenza />
      </div>
    </div>
  );
}
