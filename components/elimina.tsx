"use client";

import { useState, useTransition } from "react";
import { eliminaPasto } from "@/app/actions";

export function Elimina({ id }: { id: string }) {
  const [chiedi, setChiedi] = useState(false);
  const [attesa, avvia] = useTransition();
  if (!chiedi) {
    return (
      <button type="button" className="btn btn-vetro" onClick={() => setChiedi(true)}>
        Elimina
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-3">
      <button type="button" className="btn btn-pieno" disabled={attesa} onClick={() => avvia(() => eliminaPasto(id))}>
        {attesa ? "Elimino" : "Sì, elimina il pasto"}
      </button>
      <button type="button" className="btn btn-vetro" disabled={attesa} onClick={() => setChiedi(false)}>
        Tienilo
      </button>
    </span>
  );
}
