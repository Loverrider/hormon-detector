"use client";

export default function Errore({ retry }: { retry: () => void }) {
  return (
    <main id="contenuto" className="pagina grid place-items-center px-5">
      <div className="max-w-sm">
        <h1 className="text-3xl">Questa pagina non si è aperta</h1>
        <p className="mt-3 text-testo-2">I pasti salvati sono al loro posto.</p>
        <button type="button" className="btn btn-pieno mt-6 w-full" onClick={() => retry()}>
          Riprova
        </button>
      </div>
    </main>
  );
}
