"use client";

export default function Errore({ retry }: { retry: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <h1 className="text-4xl">Qualcosa si è inceppato</h1>
        <p className="mt-3 text-testo-2">I tuoi pasti sono al sicuro. Riprova fra un attimo.</p>
        <button type="button" className="btn btn-pieno mt-7" onClick={() => retry()}>
          Riprova
        </button>
      </div>
    </main>
  );
}
