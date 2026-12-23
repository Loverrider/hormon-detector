import type { Metadata } from "next";
import { Marchio } from "@/components/nav";
import { Piede } from "@/components/piede";

export const metadata: Metadata = { title: "Privacy" };

const SEZIONI = [
  {
    t: "Cosa salviamo",
    p: "Email, password cifrata, obiettivi e sesso biologico se li indichi, i pasti con i loro nutrienti e una miniatura delle foto. La foto originale non viene salvata.",
  },
  {
    t: "Chi legge i pasti",
    p: "Quando analizzi un pasto, testo e foto vengono inviati a Claude, l’AI di Anthropic, attraverso Vercel. Non inviamo la tua email. Anthropic può conservare le richieste fino a 30 giorni per motivi di sicurezza. Non fotografare persone o documenti.",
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
    <>
      <main className="mx-auto max-w-3xl px-5 pb-12 sm:px-8">
        <div className="flex h-20 items-center">
          <Marchio />
        </div>
        <h1 className="pt-4 text-4xl sm:text-5xl">Privacy</h1>
        <div className="mt-8 grid gap-8">
          {SEZIONI.map(({ t, p }) => (
            <section key={t}>
              <h2 className="text-xl">{t}</h2>
              <p className="mt-2 text-testo-2">{p}</p>
            </section>
          ))}
        </div>
      </main>
      <Piede />
    </>
  );
}
