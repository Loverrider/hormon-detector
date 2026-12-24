import type { AreaId } from "./engine";

/** Le cinque zone che si vedono sul volto, dall'alto in basso. I muscoli contano nel voto ma non hanno un punto sul viso. */
export const ZONE_VISO = ["pelle", "viso", "mascella", "sguardo", "capelli"] as const satisfies readonly AreaId[];
export type ZonaId = (typeof ZONE_VISO)[number];

/** Nome breve, sempre su una riga. */
export const ZONA_NOME: Record<ZonaId, string> = { pelle: "Pelle", viso: "Viso", mascella: "Mascella", sguardo: "Occhiaie", capelli: "Capelli" };
