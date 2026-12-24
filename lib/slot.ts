import type { Momento } from "./nutrients";

/** Le quattro caselle di una giornata. */
export const SLOT = ["colazione", "pranzo", "merenda", "cena"] as const;
export type Slot = (typeof SLOT)[number];

export const SLOT_NOME: Record<Slot, string> = { colazione: "Colazione", pranzo: "Pranzo", merenda: "Merenda", cena: "Cena" };
/** L'ora proposta quando si aggiunge un pasto a un giorno passato. */
export const SLOT_ORA: Record<Slot, string> = { colazione: "08:00", pranzo: "13:00", merenda: "17:00", cena: "20:00" };

export const eSlot = (x: unknown): x is Slot => SLOT.includes(x as Slot);

export function slotDaOra(ora: number): Slot {
  if (ora >= 5 && ora < 11) return "colazione";
  if (ora >= 11 && ora < 15) return "pranzo";
  if (ora >= 15 && ora < 19) return "merenda";
  return "cena";
}

/** Per il motore una cena dopo le 22 pesa di più sul sonno. `ora` è "HH:MM". */
export function momentoDi(slot: Slot, ora: string): Momento {
  const h = Number(ora.slice(0, 2));
  return slot === "cena" && (h >= 22 || h < 5) ? "notte" : slot;
}

/** "la colazione", "il pranzo": per i testi dei comandi. */
export const conArticolo = (s: Slot) => `${s === "pranzo" ? "il" : "la"} ${s}`;
