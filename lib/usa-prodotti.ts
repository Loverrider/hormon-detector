"use client";

import { useEffect, useState } from "react";
import type { Prodotto } from "./piatto";

/** I prodotti confezionati stanno sul server: si chiedono solo mentre si scrive un nome. */
export function useProdotti(nome: string): Prodotto[] {
  const [trovati, setTrovati] = useState<{ per: string; lista: Prodotto[] }>({ per: "", lista: [] });
  useEffect(() => {
    if (nome.length < 3) return;
    const stop = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/cibi?q=${encodeURIComponent(nome.slice(0, 60))}`, { signal: stop.signal });
        if (res.ok) setTrovati({ per: nome, lista: ((await res.json()) as { prodotti: Prodotto[] }).prodotti });
      } catch {
        // Senza rete restano i cibi dell'archivio.
      }
    }, 220);
    return () => {
      clearTimeout(t);
      stop.abort();
    };
  }, [nome]);
  return trovati.per === nome ? trovati.lista : [];
}
