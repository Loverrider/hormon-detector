/** La forma della pagina mentre i dati arrivano: stesse misure, così niente salta. */
export function Scheletro({ titolo, gruppi, fianco = false }: { titolo?: string; gruppi: number[]; fianco?: boolean }) {
  return (
    <main id="contenuto" aria-busy="true">
      <header className="pt-5 pb-5 lg:pt-4">
        {titolo ? <h1 className="text-[1.875rem] sm:text-4xl">{titolo}</h1> : <div className="attesa h-9 w-52 max-w-[70%]" />}
        <div className="attesa mt-3 h-4 w-36" />
      </header>
      <p role="status" className="sr-only">
        Caricamento
      </p>
      <div aria-hidden className={`grid grid-cols-1 gap-x-10 gap-y-7 ${fianco ? "lg:grid-cols-[23rem_minmax(0,1fr)]" : ""}`}>
        {fianco && (
          <div className="grid content-start gap-6">
            <div className="attesa h-20 w-44" />
            <div className="attesa h-1.5 w-full" />
            <div className="attesa h-13 w-full" />
          </div>
        )}
        <div className="grid grid-cols-1 content-start gap-7">
          {gruppi.map((righe, i) => (
            <div key={i}>
              <div className="attesa mb-3 h-3 w-28" />
              <div className="gruppo">
                {Array.from({ length: righe }, (_, j) => (
                  <div key={j} className="riga border-filo not-first:border-t">
                    <span className="attesa h-4" style={{ width: `${46 - ((i + j) % 3) * 8}%` }} />
                    <span className="attesa ml-auto h-4 w-12" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
