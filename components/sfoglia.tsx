"use client";

import { useMemo, useState } from "react";
import { quantita } from "@/lib/cibo";
import { type Categoria, type Food } from "@/lib/foods";
import { cibiDi, type Gruppo, GRUPPI, nomeCategoria } from "@/lib/gruppi";
import { IconaIndietro, IconaPiu, IconaSpunta } from "./icone";
import { BottomSheet } from "./ui/bottom-sheet";
import { Button } from "./ui/button";
import { GroupedList, ListRow } from "./ui/grouped-list";

/** Il catalogo in un foglio: prima il gruppo, poi i cibi. Si aggiunge senza lasciare il piatto. */
export function Sfoglia({ aperto, chiudi, aggiungi, dentro }: { aperto: boolean; chiudi: () => void; aggiungi: (f: Food) => void; dentro: Set<string> }) {
  const [gruppo, setGruppo] = useState<Gruppo | null>(null);
  const perCategoria = useMemo(() => {
    const m = new Map<Categoria, Food[]>();
    if (gruppo) for (const f of cibiDi(gruppo)) m.set(f.categoria, [...(m.get(f.categoria) ?? []), f]);
    for (const l of m.values()) l.sort((a, b) => a.nome.localeCompare(b.nome, "it"));
    return m;
  }, [gruppo]);
  return (
    <BottomSheet aperto={aperto} chiudi={chiudi} titolo={gruppo ? GRUPPI[gruppo].nome : "Sfoglia categorie"} azione={<Button onClick={chiudi}>Torna al piatto</Button>}>
      {gruppo === null ? (
        <ul className="gruppo">
          {(Object.keys(GRUPPI) as Gruppo[]).map((g) => (
            <ListRow key={g} titolo={GRUPPI[g].nome} sotto={GRUPPI[g].esempi} onClick={() => setGruppo(g)} />
          ))}
        </ul>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          <button type="button" className="-mt-2 -ml-1.5 inline-flex min-h-11 items-center gap-0.5 justify-self-start pr-3 font-semibold text-testo-2 hover:text-testo" onClick={() => setGruppo(null)}>
            <IconaIndietro /> Tutti i gruppi
          </button>
          {[...perCategoria].map(([c, l]) => (
            <GroupedList key={c} titolo={nomeCategoria(c)}>
              {l.map((f) => (
                <li key={f.id}>
                  <button type="button" className="riga" onClick={() => aggiungi(f)}>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{f.nome}</span>
                      <span className="block text-[0.9375rem] text-testo-2">{quantita(f, f.porzione)}</span>
                    </span>
                    {dentro.has(f.id) && (
                      <span className="flex items-center gap-1 text-[0.9375rem] text-pos">
                        <IconaSpunta className="size-4" /> Nel piatto
                      </span>
                    )}
                    <IconaPiu className="size-5 shrink-0 text-testo-2" />
                  </button>
                </li>
              ))}
            </GroupedList>
          ))}
        </div>
      )}
    </BottomSheet>
  );
}
