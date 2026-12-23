"use client";

import { useActionState } from "react";
import { cambiaPassword, eliminaAccount, salvaProfilo, type Stato } from "@/app/actions";
import { AREA_ORDER, AREAS } from "@/lib/content";
import type { Profilo } from "@/lib/supabase";
import { Esito } from "./esito";

const SESSI = [
  ["f", "Donna"],
  ["m", "Uomo"],
  ["n", "Preferisco non dirlo"],
] as const;

export function ModuloProfilo({ profilo }: { profilo: Profilo }) {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(salvaProfilo, null);
  return (
    <form action={azione} className="grid grid-cols-1 gap-x-16 gap-y-10 sm:grid-cols-2">
      <fieldset>
        <legend className="mb-4 text-2xl font-bold font-stretch-[118%] tracking-tight sm:text-3xl">Cosa pesa di più nel voto</legend>
        <div className="flex flex-wrap gap-2">
          {AREA_ORDER.map((id) => (
            <label key={id} className="pillola">
              <input
                type="checkbox"
                name="obiettivi"
                value={id}
                defaultChecked={profilo.obiettivi.includes(id)}
                className="sr-only"
              />
              {AREAS[id].obiettivo}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-4 text-2xl font-bold font-stretch-[118%] tracking-tight sm:text-3xl">Sesso biologico</legend>
        <p className="mb-4 text-testo-2">Cambia il calcolo di testosterone ed estradiolo.</p>
        <div className="flex flex-wrap gap-2">
          {SESSI.map(([v, nome]) => (
            <label key={v} className="pillola">
              <input type="radio" name="sesso" value={v} defaultChecked={profilo.sesso === v} className="sr-only" />
              {nome}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
        <button className="btn btn-pieno" disabled={attesa}>
          {attesa ? "Salvo" : "Salva le preferenze"}
        </button>
        <Esito stato={stato} />
      </div>
    </form>
  );
}

export function ModuloPassword() {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(cambiaPassword, null);
  return (
    <form action={azione} className="grid max-w-sm gap-4">
      <label className="block">
        <span className="mb-1.5 block text-testo-2">Password attuale</span>
        <input className="campo" type="password" name="attuale" required autoComplete="current-password" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-testo-2">Nuova password, almeno 8 caratteri</span>
        <input className="campo" type="password" name="nuova" required minLength={8} maxLength={72} autoComplete="new-password" />
      </label>
      <Esito stato={stato} />
      <button className="btn btn-piano justify-self-start" disabled={attesa}>
        {attesa ? "Aggiorno" : "Cambia password"}
      </button>
    </form>
  );
}

export function ModuloElimina({ testo }: { testo: string }) {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(eliminaAccount, null);
  return (
    <form action={azione} className="grid max-w-sm gap-4">
      <label className="block">
        <span className="mb-1.5 block text-testo-2">Scrivi ELIMINA per confermare</span>
        <input className="campo" name="conferma" required autoComplete="off" />
      </label>
      <Esito stato={stato} />
      <button className="btn btn-piano justify-self-start" disabled={attesa}>
        {attesa ? "Elimino" : testo}
      </button>
    </form>
  );
}
