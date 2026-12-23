import Link from "next/link";

export default function NonTrovata() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <h1 className="text-4xl sm:text-5xl">Questa pagina non esiste</h1>
        <Link href="/" className="btn btn-pieno mt-7">
          Torna alla home
        </Link>
      </div>
    </main>
  );
}
