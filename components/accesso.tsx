"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { accedi, registrati, rimanda, type Stato } from "@/app/actions";
import { svuotaBozze } from "@/lib/bozza";
import { Esito } from "./esito";
import { IconaSpunta } from "./icone";
import { Button } from "./ui/button";
import { InputField } from "./ui/input-field";

const LINK = "font-semibold text-testo underline decoration-white/40 underline-offset-4 hover:decoration-current";

/** La regola si vede prima di scrivere e si spunta da sola. */
function Regola({ password }: { password: string }) {
  const ok = password.length >= 8 && password.length <= 72;
  return (
    <span className="flex items-center gap-1.5">
      <IconaSpunta className={`size-4 shrink-0 ${ok ? "text-pos" : "text-testo-3"}`} />
      Almeno 8 caratteri, anche spazi.
    </span>
  );
}

function Posta({ email, cambia }: { email: string; cambia: () => void }) {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(rimanda, null);
  return (
    <div className="grid gap-4 p-5">
      <div role="status">
        <h2 className="text-2xl">Apri la tua posta</h2>
        <p className="mt-2 text-testo-2">
          Un link di conferma va a <span className="font-semibold text-testo [overflow-wrap:anywhere]">{email}</span>. Aprilo e sei dentro. Se non lo trovi, guarda nello spam.
        </p>
      </div>
      <Esito stato={stato} />
      <form action={azione} className="grid gap-2">
        <input type="hidden" name="email" value={email} />
        <Button type="submit" stile="piano" attesa={attesa}>
          Manda di nuovo il link
        </Button>
        <button type="button" onClick={cambia} className="rimando justify-self-center">
          Usa un’altra email
        </button>
      </form>
    </div>
  );
}

function Modulo({ nuovo, da, cambia }: { nuovo: boolean; da: string; cambia: () => void }) {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(nuovo ? registrati : accedi, null);
  const [password, setPassword] = useState("");
  if (stato?.ok === "conferma") return <Posta email={stato.email ?? ""} cambia={cambia} />;
  return (
    <form action={azione} noValidate className="grid gap-3.5 p-4 sm:gap-4 sm:p-5">
      <input type="hidden" name="da" value={da} />
      <InputField
        etichetta="Email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        defaultValue={stato?.email}
        errore={stato?.errori?.email}
      />
      <InputField
        etichetta="Password"
        name="password"
        type="password"
        maxLength={72}
        autoComplete={nuovo ? "new-password" : "current-password"}
        onChange={(e) => setPassword(e.target.value)}
        errore={stato?.errori?.password}
        regola={nuovo && <Regola password={password} />}
        accanto={
          !nuovo && (
            <Link href="/reset-password" className="-my-2 inline-flex min-h-11 items-center text-[0.875rem] whitespace-nowrap text-testo-2 underline decoration-white/30 underline-offset-4 hover:text-testo">
              Password dimenticata?
            </Link>
          )
        }
      />
      {nuovo && (
        <div>
          <div className="flex items-start gap-3">
            <input
              id="consenso"
              type="checkbox"
              name="consenso"
              className="spunta"
              aria-invalid={stato?.errori?.consenso ? true : undefined}
              aria-describedby={stato?.errori?.consenso ? "consenso-errore" : undefined}
            />
            <label htmlFor="consenso" className="py-0.5 text-[0.9375rem] leading-snug text-testo-2">
              Ho almeno 14 anni e accetto che i miei pasti vengano salvati e, quando serve, letti da un’AI. Leggi la{" "}
              <Link href="/privacy" className={LINK}>
                privacy
              </Link>
              .
            </label>
          </div>
          {stato?.errori?.consenso && (
            <p id="consenso-errore" role="alert" className="mt-1.5 text-[0.9375rem] text-[#ff7a72]">
              {stato.errori.consenso}
            </p>
          )}
        </div>
      )}
      <Esito stato={stato} />
      <Button type="submit" attesa={attesa} className="mt-0.5 w-full">
        {nuovo ? "Crea il tuo account" : "Accedi al diario"}
      </Button>
    </form>
  );
}

/** Accedi e Registrati in un riquadro solo, con le due voci in testa. */
export function Accesso({ nuovo: iniziale, da }: { nuovo: boolean; da: string }) {
  const [nuovo, setNuovo] = useState(iniziale);
  const [giro, setGiro] = useState(0);
  // Su un telefono condiviso il piatto lasciato a metà non deve passare a chi entra dopo.
  useEffect(() => svuotaBozze(), []);
  return (
    <div data-nuovo={nuovo || undefined} className="overflow-clip rounded-2xl border border-white/12 bg-scheda shadow-[inset_0_1px_0_rgb(255_255_255/0.09)]">
      <div role="group" aria-label="Accesso o registrazione" className="grid grid-cols-2 border-b border-white/12">
        {[false, true].map((v) => (
          <button
            key={String(v)}
            type="button"
            aria-pressed={nuovo === v}
            onClick={() => setNuovo(v)}
            className={`relative min-h-12 text-[1.0625rem] font-bold transition-colors focus-visible:-outline-offset-3 sm:min-h-13 ${
              nuovo === v ? "text-testo after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-testo" : "text-testo-3 hover:text-testo"
            }`}
          >
            {v ? "Registrati" : "Accedi"}
          </button>
        ))}
      </div>
      <Modulo key={`${nuovo}-${giro}`} nuovo={nuovo} da={da} cambia={() => setGiro((n) => n + 1)} />
    </div>
  );
}
