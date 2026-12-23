import type { Stato } from "@/app/actions";

/** Messaggio di errore o conferma sotto a un modulo. */
export function Esito({ stato }: { stato: Stato }) {
  const testo = stato?.errore ?? stato?.ok;
  return (
    <p role={stato?.errore ? "alert" : "status"} className={testo ? "flex gap-3" : "hidden"}>
      <span
        className={`mt-[0.45em] size-2.5 shrink-0 rounded-full ${stato?.errore ? "bg-neg" : "bg-pos"}`}
        aria-hidden
      />
      {testo}
    </p>
  );
}
