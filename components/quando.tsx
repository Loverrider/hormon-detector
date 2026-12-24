"use client";

import { useState } from "react";
import { eGiorno } from "@/lib/date";
import { BottomSheet } from "./ui/bottom-sheet";
import { Button } from "./ui/button";
import { InputField } from "./ui/input-field";

/** Giorno e ora del pasto, per chi lo segna più tardi. */
export function Quando({ aperto, chiudi, oggi, giorno, ora, cambia }: { aperto: boolean; chiudi: () => void; oggi: string; giorno: string; ora: string; cambia: (giorno: string, ora: string) => void }) {
  const [g, setG] = useState<string | null>(null);
  const [o, setO] = useState<string | null>(null);
  const sbagliato = g !== null && (!eGiorno(g) || g > oggi);
  const fine = () => {
    setG(null);
    setO(null);
    chiudi();
  };
  return (
    <BottomSheet
      aperto={aperto}
      chiudi={fine}
      titolo="Quando"
      azione={
        <Button
          disabled={sbagliato || o === ""}
          onClick={() => {
            if (g !== null || o !== null) cambia(g ?? giorno, o ?? ora);
            fine();
          }}
        >
          Usa questo orario
        </Button>
      }
    >
      <div className="grid gap-4">
        <InputField etichetta="Giorno" type="date" max={oggi} value={g ?? giorno} onChange={(e) => setG(e.target.value)} errore={sbagliato ? "Scegli oggi o un giorno passato." : undefined} />
        <InputField etichetta="Ora" type="time" value={o ?? ora} onChange={(e) => setO(e.target.value)} />
      </div>
    </BottomSheet>
  );
}
