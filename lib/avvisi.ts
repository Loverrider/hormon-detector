"use client";

import { useSyncExternalStore } from "react";

export type Avviso = { id: number; testo: string; azione?: { nome: string; fai: () => void }; errore?: boolean };

let attuale: Avviso | null = null;
let conto = 0;
const ascolti = new Set<() => void>();
const dillo = () => ascolti.forEach((f) => f());

/** Un messaggio breve sopra alla barra. Con `azione` si può tornare indietro. */
export function avvisa(testo: string, altro: Omit<Avviso, "id" | "testo"> = {}) {
  attuale = { id: ++conto, testo, ...altro };
  dillo();
}
/** Chiude quell'avviso, o quello aperto se non si dice quale. */
export function chiudiAvviso(id = attuale?.id) {
  if (!attuale || attuale.id !== id) return;
  attuale = null;
  dillo();
}

const ascolta = (f: () => void) => {
  ascolti.add(f);
  return () => void ascolti.delete(f);
};
export const useAvviso = () => useSyncExternalStore(ascolta, () => attuale, () => null);
