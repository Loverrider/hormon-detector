"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { accedi, registrati, type Stato } from "@/app/actions";
import { Esito } from "./esito";

function Modulo({ nuovo }: { nuovo: boolean }) {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(nuovo ? registrati : accedi, null);
  const [vedi, setVedi] = useState(false);
  return (
    <form action={azione} className="grid gap-5">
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
            className="absolute inset-y-0 right-1 px-3 text-testo-2 hover:text-testo"
          >
            {vedi ? "Nascondi" : "Mostra"}
          </button>
        </div>
        {nuovo && (
          <p id="regola" className="mt-1.5 text-sm text-testo-3">
            Almeno 8 caratteri. Salvala bene: per ora non si può recuperare via email.
          </p>
        )}
      </div>
      {nuovo && (
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consenso" required className="mt-1 size-5 shrink-0 accent-testo" />
          <span className="text-testo-2">
            Ho almeno 14 anni e accetto che i miei pasti vengano salvati e letti da un’AI, come spiegato nella{" "}
            <Link href="/privacy" className="text-testo underline underline-offset-4">
              pagina privacy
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

export function Accesso({ nuovo: iniziale }: { nuovo: boolean }) {
  const [nuovo, setNuovo] = useState(iniziale);
  return (
    <div className="vetro w-full max-w-md p-6 sm:p-8">
      <div className="incavo relative mb-7 grid grid-cols-2 rounded-full p-1">
        <span
          className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-white/[0.14] shadow-[inset_0_1px_0_rgb(255_255_255/0.28)] transition-transform duration-500 ease-liquido"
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
      <Modulo key={String(nuovo)} nuovo={nuovo} />
    </div>
  );
}
