"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { accedi, registrati, type Stato } from "@/app/actions";
import { Esito } from "./esito";

function Modulo({ nuovo, da }: { nuovo: boolean; da: string }) {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(nuovo ? registrati : accedi, null);
  const [vedi, setVedi] = useState(false);
  return (
    <form action={azione} className="grid gap-4">
      <input type="hidden" name="da" value={da} />
      <label className="block">
        <span className="mb-1.5 block text-testo-2">Email</span>
        <input className="campo" type="email" name="email" required autoComplete="email" defaultValue={stato?.email} />
      </label>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-testo-2">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            className="campo pr-24"
            type={vedi ? "text" : "password"}
            name="password"
            required
            minLength={nuovo ? 8 : undefined}
            maxLength={72}
            autoComplete={nuovo ? "new-password" : "current-password"}
            aria-describedby={nuovo ? "regola" : undefined}
          />
          <button
            type="button"
            onClick={() => setVedi((v) => !v)}
            className="absolute inset-y-0 right-1 min-w-11 px-3 text-testo-2 hover:text-testo"
          >
            {vedi ? "Nascondi" : "Mostra"}
          </button>
        </div>
        {nuovo && (
          <p id="regola" className="mt-1.5 text-[0.9375rem] text-testo-2">
            Almeno 8 caratteri. Salvala: non si può recuperare.
          </p>
        )}
      </div>
      {nuovo && (
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consenso" required className="mt-1 size-5 shrink-0 accent-testo" />
          <span className="text-testo-2">
            Ho almeno 14 anni. I miei pasti vengono salvati e, quando serve, letti da un’AI:{" "}
            <Link href="/privacy" className="text-testo underline underline-offset-4">
              privacy
            </Link>
            .
          </span>
        </label>
      )}
      <Esito stato={stato} />
      <button className="btn btn-pieno" disabled={attesa}>
        {attesa ? "Un attimo" : nuovo ? "Crea account" : "Accedi"}
      </button>
    </form>
  );
}

export function Accesso({ nuovo: iniziale, da }: { nuovo: boolean; da: string }) {
  const [nuovo, setNuovo] = useState(iniziale);
  return (
    <div className="w-full">
      <div className="relative mb-5 grid grid-cols-2 rounded-full bg-white/8 p-1">
        <span
          className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-white/16 scorre transition-transform duration-400 ease-liquido"
          style={{ transform: `translateX(${nuovo ? 100 : 0}%)` }}
          aria-hidden
        />
        {[false, true].map((v) => (
          <button
            key={String(v)}
            type="button"
            aria-pressed={nuovo === v}
            onClick={() => setNuovo(v)}
            className={`relative h-11 rounded-full font-semibold transition-colors ${nuovo === v ? "" : "text-testo-2"}`}
          >
            {v ? "Registrati" : "Accedi"}
          </button>
        ))}
      </div>
      <Modulo key={String(nuovo)} nuovo={nuovo} da={da} />
    </div>
  );
}
