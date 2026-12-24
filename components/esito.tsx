import type { Stato } from "@/app/actions";

/** Errore o conferma che non riguarda un campo solo. */
export function Esito({ stato }: { stato: Stato }) {
  const testo = stato?.errore ?? stato?.ok;
  if (!testo) return null;
  return (
    <p
      role={stato?.errore ? "alert" : "status"}
      className={`rounded-xl px-3.5 py-2.5 text-[0.9375rem] leading-snug ${stato?.errore ? "bg-neg/12 text-[#ff9a94]" : "bg-pos/12 text-[#7fe6cb]"}`}
    >
      {testo}
    </p>
  );
}
