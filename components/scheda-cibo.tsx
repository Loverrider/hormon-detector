"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useMemo, useState } from "react";
import { ancoreDi } from "@/lib/ancore";
import { mettiNelPiatto } from "@/lib/bozza";
import { esamina, quantita, type Taratura } from "@/lib/cibo";
import { num } from "@/lib/colore";
import type { Riga } from "@/lib/piatto";
import { Nutrienti } from "./nutrienti";
import { Punteggio } from "./punteggio";
import { perPeso, RigaOrmone } from "./riga";
import { Avvertenza } from "./testata";
import { Button } from "./ui/button";
import { GroupedList } from "./ui/grouped-list";
import { InputField } from "./ui/input-field";
import { PortionAnchorSelector } from "./ui/portion-anchor-selector";
import { ZoneVolto } from "./zone-volto";

/** Un cibo da solo: cambia la porzione e vedi subito cosa muove. */
export function SchedaCibo({ riga, taratura, esatti, children }: { riga: Riga; taratura: Taratura; esatti: boolean; children?: ReactNode }) {
  const router = useRouter();
  const [grammi, setGrammi] = useState(riga.grammi);
  const [scritti, setScritti] = useState(String(riga.grammi));
  const ancore = useMemo(() => ancoreDi(riga), [riga]);
  const a = useMemo(() => esamina(riga, grammi, taratura), [riga, grammi, taratura]);
  const scelta = ancore.findIndex((x) => x.grammi === grammi);
  const cambia = (g: number) => {
    setGrammi(g);
    setScritti(String(g));
  };
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-7 lg:grid-cols-[23rem_minmax(0,1fr)]">
      <div className="gap-6 max-lg:contents lg:sticky lg:top-6 lg:grid lg:self-start">
        <Punteggio punteggio={a.punteggio} testo={quantita(riga, grammi)} />
        {children}
        {esatti ? (
          <InputField
            etichetta="Grammi"
            inputMode="decimal"
            value={scritti}
            onChange={(e) => {
              const t = e.target.value.replace(/[^\d.,]/g, "");
              setScritti(t);
              const g = Number(t.replace(",", "."));
              if (g > 0 && g <= 3000) setGrammi(g);
            }}
          />
        ) : (
          <PortionAnchorSelector
            titolo="Porzione"
            opzioni={ancore.map((x) => ({ ...x, quanto: `${num(x.grammi, 1)} g` }))}
            scelta={scelta < 0 ? null : scelta}
            scegli={(i) => cambia(ancore[i].grammi)}
          />
        )}
        <div className="azione max-lg:order-last">
          <Button
            className="w-full"
            onClick={() => {
              mettiNelPiatto({ ...riga, grammi, ancora: ancore[scelta]?.misura });
              router.push("/pasto");
            }}
          >
            Aggiungi a un pasto
          </Button>
        </div>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-7">
        <ZoneVolto zone={a.aree} />
        <GroupedList titolo="Ormoni, dal più mosso">
          {perPeso(a.ormoni).map((o) => (
            <RigaOrmone key={o.id} o={o} href={`/analisi/${o.id}`} />
          ))}
        </GroupedList>
        <Nutrienti righe={[riga]} grammi={grammi} />
        <Avvertenza />
      </div>
    </div>
  );
}
