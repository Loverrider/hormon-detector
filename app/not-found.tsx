import Link from "next/link";

export default function NonTrovata() {
  return (
    <main id="contenuto" className="pagina grid place-items-center px-5 text-center">
      <div>
        <h1 className="text-4xl sm:text-5xl">Questa pagina non esiste</h1>
        <Link href="/app" className="btn btn-pieno mt-7">
          Torna ai pasti
        </Link>
      </div>
    </main>
  );
}
