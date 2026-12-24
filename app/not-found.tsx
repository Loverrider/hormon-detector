import Link from "next/link";
import { CASA } from "@/lib/percorsi";

export default function NonTrovata() {
  return (
    <main id="contenuto" className="pagina grid place-items-center px-5">
      <div className="max-w-sm">
        <h1 className="text-3xl">Questa pagina non esiste</h1>
        <p className="mt-3 text-testo-2">Il collegamento è vecchio, oppure quel pasto è stato eliminato.</p>
        <Link href={CASA} className="btn btn-pieno mt-6 w-full">
          Torna ai cibi
        </Link>
      </div>
    </main>
  );
}
