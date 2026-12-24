"use client";

import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import { salvaNome, type Stato } from "@/app/actions";
import { avvisa } from "@/lib/avvisi";
import { num } from "@/lib/colore";
import { BottomSheet } from "./ui/bottom-sheet";
import { Button } from "./ui/button";
import { InputField } from "./ui/input-field";

const ascolta = (f: () => void) => {
  addEventListener("online", f);
  addEventListener("offline", f);
  return () => {
    removeEventListener("online", f);
    removeEventListener("offline", f);
  };
};

const iniziali = (nome: string | null, email: string) => {
  const parole = (nome ?? email.split("@")[0]).split(/[\s._-]+/).filter(Boolean);
  return (parole.length > 1 ? parole[0][0] + parole.at(-1)![0] : (parole[0] ?? "?").slice(0, 2)).toUpperCase();
};

/** Chi sei, con lo stato vero dei dati: letti dal database a quell'ora, o senza rete. */
export function Identita({ nome, email, pasti, giorni, letto }: { nome: string | null; email: string; pasti: number; giorni: number; letto: string }) {
  const rete = useSyncExternalStore(ascolta, () => navigator.onLine, () => true);
  const [aperto, setAperto] = useState(false);
  return (
    <section aria-label="Il tuo account" className="gruppo">
      <div className="flex items-center gap-4 p-4">
        <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-2xl bg-testo text-2xl font-bold text-nero font-stretch-[112%]">
          {iniziali(nome, email)}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[1.375rem]">{nome ?? "Il tuo profilo"}</h1>
          <p className="truncate text-[0.9375rem] text-testo-2">{email}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 border-t border-filo">
        {[
          [pasti, pasti === 1 ? "pasto analizzato" : "pasti analizzati"],
          [giorni, giorni === 1 ? "giorno registrato" : "giorni registrati"],
        ].map(([n, t]) => (
          <div key={t} className="flex flex-col-reverse px-4 py-3 not-first:border-l not-first:border-filo">
            <dt className="text-[0.9375rem] text-testo-2">{t}</dt>
            <dd className="cifra mb-2 text-[1.75rem]">{num(n as number)}</dd>
          </div>
        ))}
      </dl>
      <div className="flex min-h-14 items-center justify-between gap-2 border-t border-filo py-1 pr-2 pl-4">
        <p className="flex min-w-0 items-center gap-2 text-[0.875rem] text-testo-2" role="status">
          <span aria-hidden className={`size-2 shrink-0 rounded-full ${rete ? "bg-pos" : "bg-occhio"}`} />
          {rete ? `Sincronizzato alle ${letto}` : `Senza rete, dati delle ${letto}`}
        </p>
        <button type="button" className="min-h-11 shrink-0 rounded-lg px-2 font-semibold hover:bg-white/6" onClick={() => setAperto(true)} aria-haspopup="dialog">
          {nome ? "Cambia nome" : "Aggiungi nome"}
        </button>
      </div>
      <Nome nome={nome} aperto={aperto} chiudi={() => setAperto(false)} />
    </section>
  );
}

function Nome({ nome, aperto, chiudi }: { nome: string | null; aperto: boolean; chiudi: () => void }) {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(salvaNome, null);
  useEffect(() => {
    if (stato?.ok) {
      chiudi();
      avvisa("Nome salvato.");
    }
    // Conta solo l'esito: `chiudi` cambia a ogni disegno.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stato]);
  return (
    <BottomSheet
      aperto={aperto}
      chiudi={chiudi}
      titolo="Il tuo nome"
      azione={
        <Button type="submit" form="nome" attesa={attesa}>
          Salva il nome
        </Button>
      }
    >
      <form id="nome" action={azione} noValidate>
        <InputField etichetta="Nome" name="nome" autoComplete="nickname" maxLength={40} defaultValue={nome ?? ""} errore={stato?.errori?.nome ?? stato?.errore} regola="Lo vedi solo tu. Lascialo vuoto per toglierlo." />
      </form>
    </BottomSheet>
  );
}
