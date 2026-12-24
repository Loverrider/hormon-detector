"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Riga, Rifinitura } from "./piatto";
import type { Slot } from "./slot";

type Note = { commento?: string; consigli?: string[]; sicurezza?: "alta" | "media" | "bassa" };

/** Il piatto non ancora salvato. Vive nella scheda del browser: cambiando sezione non si perde. */
export type Bozza = {
  righe: Riga[];
  rifinitura: Rifinitura;
  /** Vuoti finché nessuno li tocca: valgono l'ora e il giorno di adesso. */
  slot: Slot | null;
  giorno: string | null;
  ora: string | null;
  nome?: string;
  note: Note;
  miniatura: string | null;
};

export const VUOTA: Bozza = { righe: [], rifinitura: {}, slot: null, giorno: null, ora: null, note: {}, miniatura: null };
export const NUOVO = "nuovo";

const PREFISSO = "piatto:";
const stato = new Map<string, Bozza>();
const ascolti = new Set<() => void>();
const avvisa = () => ascolti.forEach((f) => f());

function leggi(chiave: string, iniziale: Bozza): Bozza {
  const gia = stato.get(chiave);
  if (gia) return gia;
  let b = iniziale;
  try {
    const x = sessionStorage.getItem(PREFISSO + chiave);
    if (x) b = { ...VUOTA, ...(JSON.parse(x) as Bozza) };
  } catch {
    // Memoria del browser spenta o rovinata: si parte dal piatto iniziale.
  }
  stato.set(chiave, b);
  return b;
}

function scrivi(chiave: string, b: Bozza) {
  stato.set(chiave, b);
  try {
    sessionStorage.setItem(PREFISSO + chiave, JSON.stringify(b));
  } catch {}
  avvisa();
}

export function togliBozza(chiave: string) {
  stato.delete(chiave);
  try {
    sessionStorage.removeItem(PREFISSO + chiave);
  } catch {}
  avvisa();
}

export function svuotaBozze() {
  stato.clear();
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith(PREFISSO)) sessionStorage.removeItem(k);
  } catch {}
  avvisa();
}

/** Aggiunge al piatto nuovo; lo stesso alimento due volte somma le quantità. */
export function aggiungiA(b: Bozza, nuove: Riga[]): Bozza {
  const righe = [...b.righe];
  for (const r of nuove) {
    const i = righe.findIndex((x) => x.chiave === r.chiave);
    if (i < 0) righe.push(r);
    else righe[i] = { ...righe[i], grammi: Math.min(3000, righe[i].grammi + r.grammi), ancora: undefined };
  }
  return { ...b, righe };
}
export const mettiNelPiatto = (r: Riga) => scrivi(NUOVO, aggiungiA(leggi(NUOVO, VUOTA), [r]));

const ascolta = (f: () => void) => {
  ascolti.add(f);
  return () => void ascolti.delete(f);
};

export function useBozza(chiave = NUOVO, iniziale = VUOTA) {
  const b = useSyncExternalStore(ascolta, () => leggi(chiave, iniziale), () => iniziale);
  const cambia = useCallback((f: (b: Bozza) => Bozza) => scrivi(chiave, f(leggi(chiave, iniziale))), [chiave, iniziale]);
  return [b, cambia] as const;
}
