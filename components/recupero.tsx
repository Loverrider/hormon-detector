"use client";

import { useActionState } from "react";
import { nuovaPassword, recupera, type Stato } from "@/app/actions";
import { Esito } from "./esito";
import { Button } from "./ui/button";
import { InputField } from "./ui/input-field";

const RIQUADRO = "grid gap-4 rounded-2xl border border-white/12 bg-scheda p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.09)]";

export function ChiediLink() {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(recupera, null);
  if (stato?.ok) {
    return (
      <div className={RIQUADRO} role="status">
        <h2 className="text-xl">Apri la tua posta</h2>
        <p className="text-testo-2">
          Se <span className="font-semibold text-testo [overflow-wrap:anywhere]">{stato.email}</span> ha un account, il link arriva fra poco. Vale un’ora. Se non lo trovi, guarda nello spam.
        </p>
      </div>
    );
  }
  return (
    <form action={azione} noValidate className={RIQUADRO}>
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
      <Esito stato={stato} />
      <Button type="submit" attesa={attesa}>
        Manda il link
      </Button>
    </form>
  );
}

export function SceltaPassword({ email }: { email: string }) {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(nuovaPassword, null);
  return (
    <form action={azione} noValidate className={RIQUADRO}>
      {/* Per il gestore di password: dice a quale account appartiene quella nuova. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <InputField
        etichetta="Nuova password"
        name="password"
        type="password"
        autoComplete="new-password"
        maxLength={72}
        errore={stato?.errori?.password}
        regola="Almeno 8 caratteri, anche spazi."
      />
      <Esito stato={stato} />
      <Button type="submit" attesa={attesa}>
        Salva la password
      </Button>
    </form>
  );
}
