import type { Metadata } from "next";
import Link from "next/link";
import { Marchio } from "@/components/marchio";

export const metadata: Metadata = { title: "Privacy" };

const SEZIONI = [
  {
    t: "Cosa salviamo",
    p: "Email, password cifrata, obiettivi e sesso biologico se li indichi, i pasti con i loro nutrienti e una miniatura delle foto. La foto originale non viene salvata.",
  },
  {
    t: "Chi legge i pasti",
    p: "Se scrivi cibi che l’archivio conosce, il pasto non esce dal nostro server. Se aggiungi una foto, o parole che l’archivio non conosce, testo e foto vengono inviati a Claude, l’AI di Anthropic, attraverso Vercel. Non inviamo la tua email. Anthropic può conservare le richieste fino a 30 giorni per motivi di sicurezza. Non fotografare persone o documenti.",
  },
  {
    t: "Dove stanno i dati",
    p: "Il sito è ospitato da Vercel e il database da Supabase. Ogni utente può leggere solo i propri dati.",
  },
  {
    t: "Iscrizione",
    p: "Per limitare gli abusi teniamo per un’ora un codice cifrato ricavato dal tuo indirizzo IP.",
  },
  {
    t: "Cookie",
    p: "Usiamo solo il cookie che ti tiene collegato. Nessuna pubblicità e nessun tracciamento.",
  },
  {
    t: "Cancellare tutto",
    p: "Dal profilo puoi eliminare l’account: pasti, miniature e preferenze spariscono subito dal database. Se il login è nato in un’altra app collegata, quello resta.",
  },
];

export default function Privacy() {
  return (
    <div className="pagina">
      <main id="contenuto" className="mx-auto max-w-[80rem] px-5 pb-16 sm:px-8">
        <Marchio href="/login" />
        <h1 className="pt-4 text-4xl sm:pt-8 sm:text-5xl">Privacy</h1>
        <div className="mt-10 grid gap-x-16 gap-y-9 md:grid-cols-2">
          {SEZIONI.map(({ t, p }) => (
            <section key={t}>
              <h2 className="text-xl">{t}</h2>
              <p className="mt-2 text-testo-2">{p}</p>
            </section>
          ))}
        </div>
        <Link href="/login" className="btn btn-piano mt-12">
          Torna all’accesso
        </Link>
      </main>
    </div>
  );
}
