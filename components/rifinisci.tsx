"use client";

import { useMemo, useState } from "react";
import { haAmidi } from "@/lib/ancore";
import type { Bozza } from "@/lib/bozza";
import { num } from "@/lib/colore";
import { MANUALI, type ManualKey } from "@/lib/nutrients";
import { type Livello, livello, OLIO, type Rifinitura, SALE, stimaBase, ZUCCHERI } from "@/lib/piatto";
import type { Segno } from "@/lib/ancore";
import { IconaFreccia } from "./icone";
import { Porzione } from "./riga-piatto";
import { BottomSheet } from "./ui/bottom-sheet";
import { Button } from "./ui/button";
import { InputField } from "./ui/input-field";
import { PortionAnchorSelector } from "./ui/portion-anchor-selector";

const conSegno = (l: Livello[], segno: Segno) => l.map((x) => ({ ...x, segno }));
const LIVELLI = { sale: conSegno(SALE, "cucchiaino"), zuccheri: conSegno(ZUCCHERI, "bustina"), olio: conSegno(OLIO, "goccia") };

/** Sale, zuccheri, olio e amidi con le misure di casa. Si parte sempre dalla stima: si tocca solo quello che si sa. */
export function Rifinisci({ aperto, chiudi, b, cambia, esatti }: { aperto: boolean; chiudi: () => void; b: Bozza; cambia: (f: (b: Bozza) => Bozza) => void; esatti: boolean }) {
  const r = b.rifinitura;
  const base = useMemo(() => stimaBase(b.righe, r.olio), [b.righe, r.olio]);
  const amidi = b.righe.map((x, i) => [x, i] as const).filter(([x]) => haAmidi(x));
  const metti = (x: Partial<Rifinitura>) => cambia((y) => ({ ...y, rifinitura: { ...y.rifinitura, ...x } }));
  const togli = (k: "sale" | "zuccheri") =>
    cambia((y) => {
      const resto = { ...y.rifinitura };
      delete resto[k];
      return { ...y, rifinitura: resto };
    });

  const gruppo = (k: "sale" | "zuccheri", titolo: string, stima: number) => (
    <PortionAnchorSelector
      titolo={titolo}
      nota={`Stima dai cibi: ${num(stima, 1)} g`}
      opzioni={LIVELLI[k]}
      scelta={r[k] ?? (b.righe.length ? livello(LIVELLI[k], stima) : null)}
      scegli={(i) => metti({ [k]: i })}
      accanto={
        r[k] !== undefined && (
          <button type="button" className="-my-2 min-h-11 text-[0.9375rem] font-semibold text-testo-2 underline decoration-white/30 underline-offset-4 hover:text-testo" onClick={() => togli(k)}>
            Torna alla stima
          </button>
        )
      }
    />
  );

  return (
    <BottomSheet aperto={aperto} chiudi={chiudi} titolo="Rifinisci" azione={<Button onClick={chiudi}>Fatto</Button>}>
      <div className="grid gap-7">
        <p className="text-testo-2">Qui trovi la stima dei cibi nel piatto. Cambia solo quello che sai.</p>
        {gruppo("sale", "Sale", base.salt)}
        {gruppo("zuccheri", "Zuccheri aggiunti", base.freeSugar)}
        <PortionAnchorSelector titolo="Olio in più" nota="1 cucchiaio = 10 g" opzioni={LIVELLI.olio} scelta={r.olio ?? 0} scegli={(i) => metti({ olio: i || undefined })} />
        {amidi.map(([x, i]) => (
          <Porzione
            key={x.chiave}
            r={x}
            titolo={x.nome}
            metti={(grammi, ancora) => cambia((y) => ({ ...y, righe: y.righe.map((z, j) => (j === i ? { ...z, grammi, ancora } : z)) }))}
          />
        ))}
        <Esatti esatti={r.esatti ?? {}} cambia={(e) => metti({ esatti: Object.keys(e).length ? e : undefined })} aperti={esatti} />
      </div>
    </BottomSheet>
  );
}

/** Per chi ha l'etichetta in mano: i valori scritti qui vincono sulla stima. */
function Esatti({ esatti, cambia, aperti }: { esatti: Partial<Record<ManualKey, number>>; cambia: (e: Partial<Record<ManualKey, number>>) => void; aperti: boolean }) {
  const [testi, setTesti] = useState<Partial<Record<ManualKey, string>>>(() => Object.fromEntries(Object.entries(esatti).map(([k, v]) => [k, num(v, 1).replace(/\./g, "")])));
  const [errori, setErrori] = useState<Partial<Record<ManualKey, string>>>({});
  const quanti = Object.keys(esatti).length;
  const scrivi = (k: ManualKey, t: string) => {
    const pulito = t.replace(/[^\d.,]/g, "");
    setTesti((x) => ({ ...x, [k]: pulito }));
    const v = Number(pulito.replace(",", "."));
    const buono = pulito !== "" && Number.isFinite(v) && v <= 5000;
    setErrori((x) => ({ ...x, [k]: pulito === "" || buono ? undefined : "Serve un numero, come 2,5." }));
    const nuovi = { ...esatti };
    if (buono) nuovi[k] = v;
    else delete nuovi[k];
    cambia(nuovi);
  };
  return (
    <details className="gruppo" open={aperti || quanti > 0}>
      <summary className="riga">
        <span className="flex-1 font-semibold">Inserisci grammi esatti</span>
        {quanti > 0 && <span className="text-testo-2">{quanti === 1 ? "1 valore" : `${quanti} valori`}</span>}
        <IconaFreccia className="freccia -mr-1 size-4" />
      </summary>
      <div className="border-t border-filo p-4">
        <p className="mb-3 text-[0.9375rem] leading-snug text-testo-2">Totali del pasto, come sull’etichetta. Vincono sulla stima.</p>
        <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
          {MANUALI.map(({ key, label, unit }) => (
            <InputField
              key={key}
              etichetta={`${label}, ${unit}`}
              inputMode="decimal"
              autoComplete="off"
              value={testi[key] ?? ""}
              onChange={(e) => scrivi(key, e.target.value)}
              errore={errori[key]}
              className="self-end text-[0.9375rem]"
            />
          ))}
        </div>
      </div>
    </details>
  );
}
