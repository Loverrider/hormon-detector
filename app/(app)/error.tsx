"use client";

/** Un errore di lettura non toglie la barra: si riprova o si cambia sezione. */
export default function Errore({ retry }: { retry: () => void }) {
  return (
    <main id="contenuto" className="pt-10">
      <div role="alert" className="gruppo max-w-md p-5">
        <h1 className="text-2xl">Dati non arrivati</h1>
        <p className="mt-2 text-testo-2">Il diario non ha risposto. I pasti salvati sono al loro posto.</p>
        <button type="button" className="btn btn-piano mt-5" onClick={() => retry()}>
          Riprova
        </button>
      </div>
    </main>
  );
}
