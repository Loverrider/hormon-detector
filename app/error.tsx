"use client";

export default function Errore({ retry }: { retry: () => void }) {
  return (
    <main id="contenuto" className="pagina grid place-items-center px-5 text-center">
      <div>
        <h1 className="text-4xl sm:text-5xl">Questa pagina non si è aperta</h1>
        <p className="mt-4 text-testo-2">I tuoi pasti salvati sono al loro posto.</p>
        <button type="button" className="btn btn-pieno mt-7" onClick={() => retry()}>
          Riprova
        </button>
      </div>
    </main>
  );
}
