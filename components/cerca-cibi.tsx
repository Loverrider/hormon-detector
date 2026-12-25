"use client";

import Link from "next/link";
import { type ReactNode, useDeferredValue, useMemo, useState } from "react";
import { esamina, quantita, type Taratura, votoCibo } from "@/lib/cibo";
import { suggerisci } from "@/lib/foods";
import { nomeCategoria } from "@/lib/gruppi";
import { nomeProdotto } from "@/lib/piatto";
import { useProdotti } from "@/lib/usa-prodotti";
import { CampoCerca } from "./campo-cerca";
import { RigaCibo } from "./riga-cibo";
import { GroupedList } from "./ui/grouped-list";

/** Ricerca istantanea nel catalogo. Finché è vuota lascia il posto ai gruppi da sfogliare. */
export function CercaCibi({
  taratura,
  quanti,
  totProdotti,
  children,
}: {
  taratura: Taratura;
  quanti: number;
  totProdotti: number;
  children: ReactNode;
}) {
  const [testo, setTesto] = useState("");
  const cerca = useDeferredValue(testo).trim();
  const cibi = useMemo(() => suggerisci(cerca, 12).map((f) => ({ f, voto: votoCibo(f, taratura) })), [cerca, taratura]);
  const prodotti = useProdotti(cerca, 16);
  return (
    <div className="grid grid-cols-1 gap-6">
      <CampoCerca
        testo={testo}
        setTesto={setTesto}
        etichetta="Cerca un cibo o una marca"
        placeholder={`Cerca fra ${quanti.toLocaleString("it-IT")} cibi e ${totProdotti.toLocaleString("it-IT")} prodotti`}
      />
      {cerca.length < 2 ? (
        children
      ) : (
        <div className="grid grid-cols-1 gap-6" aria-live="polite">
          {cibi.length > 0 && (
            <GroupedList titolo="Cibi e piatti">
              {cibi.map(({ f, voto }) => (
                <RigaCibo key={f.id} id={f.id} nome={f.nome} sotto={quantita(f, f.porzione)} voto={voto} />
              ))}
            </GroupedList>
          )}
          {prodotti.length > 0 && (
            <GroupedList titolo="Confezionati">
              {prodotti.map((p) => (
                <RigaCibo key={p.codice} prodotto id={p.codice} nome={nomeProdotto(p)} sotto={`${nomeCategoria(null)}, ${p.porzione} g`} voto={esamina(p, p.porzione, taratura).punteggio} />
              ))}
            </GroupedList>
          )}
          {cibi.length === 0 && prodotti.length === 0 && (
            <div className="gruppo p-5">
              <h2 className="text-xl">Nessun cibo con «{cerca.slice(0, 40)}»</h2>
              <p className="mt-2 text-testo-2">Prova con il nome dell’ingrediente. Oppure scrivi il piatto intero in Pasto: viene diviso in ingredienti.</p>
              <Link href="/pasto" className="btn btn-piano mt-4">
                Vai a Pasto
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
