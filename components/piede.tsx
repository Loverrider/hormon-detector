import Link from "next/link";

export function Piede() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 pt-4 pb-10 text-testo-3 sm:px-8">
      <p>Stime a scopo informativo, non consigli medici.</p>
      <nav aria-label="Informazioni" className="flex gap-6">
        <Link href="/ormoni" className="flex min-h-11 items-center hover:text-testo">
          Gli ormoni e le fonti
        </Link>
        <Link href="/privacy" className="flex min-h-11 items-center hover:text-testo">
          Privacy
        </Link>
      </nav>
    </footer>
  );
}
