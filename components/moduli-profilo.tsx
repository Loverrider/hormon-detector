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
    <form action={azione} className="grid gap-7">
      <fieldset>
        <legend className="mb-1 font-semibold">A cosa tieni di più?</legend>
        <p className="mb-3 text-testo-2">Quello che scegli pesa di più nel punteggio.</p>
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
        <legend className="mb-1 font-semibold">Sesso biologico</legend>
        <p className="mb-3 text-testo-2">Serve per testosterone ed estradiolo, che reagiscono in modo diverso.</p>
        <div className="flex flex-wrap gap-2">
          {SESSI.map(([v, nome]) => (
            <label key={v} className="pillola">
              <input type="radio" name="sesso" value={v} defaultChecked={profilo.sesso === v} className="sr-only" />
              {nome}
            </label>
          ))}
        </div>
      </fieldset>
      <Esito stato={stato} />
      <button className="btn btn-pieno justify-self-start" disabled={attesa}>
        {attesa ? "Salvo" : "Salva"}
      </button>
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
      <button className="btn btn-vetro justify-self-start" disabled={attesa}>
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
      <button className="btn btn-vetro justify-self-start" disabled={attesa}>
        {attesa ? "Elimino" : testo}
      </button>
    </form>
  );
}
