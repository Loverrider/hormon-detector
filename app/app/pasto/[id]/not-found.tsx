import Link from "next/link";

export default function NonTrovato() {
  return (
    <main className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <h1 className="text-4xl">Questo pasto non c’è</h1>
        <p className="mt-3 text-testo-2">Forse l’hai eliminato, o il link non è completo.</p>
        <Link href="/app/diario" className="btn btn-pieno mt-6">
          Vai al diario
        </Link>
      </div>
    </main>
  );
}
