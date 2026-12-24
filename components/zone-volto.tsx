import type { ReactNode } from "react";
import type { AreaId } from "@/lib/engine";
import { ZONE_VISO } from "@/lib/zone";
import { RigaZona } from "./riga";
import { Scansione } from "./scansione";

type Zona = { id: AreaId; valore: number };

/** Il volto con le cinque zone e, sotto, le stesse zone in riga. */
export function ZoneVolto<T extends Zona>({ titolo = "Zone del viso", zone, dettaglio }: { titolo?: string; zone: T[]; dettaglio?: (z: T) => ReactNode }) {
  return (
    <section>
      <h2 className="titoletto px-1 pb-2">{titolo}</h2>
      <div className="gruppo">
        <div className="px-4 pt-5">
          <Scansione valori={Object.fromEntries(zone.map((x) => [x.id, x.valore]))} className="mx-auto h-60 max-w-md" />
        </div>
        <ul className="border-t border-filo [&>li+li]:border-t [&>li+li]:border-filo">
          {ZONE_VISO.map((id) => {
            const z = zone.find((x) => x.id === id);
            return (
              z && (
                <RigaZona key={id} id={id} valore={z.valore}>
                  {dettaglio?.(z)}
                </RigaZona>
              )
            );
          })}
        </ul>
      </div>
    </section>
  );
}
