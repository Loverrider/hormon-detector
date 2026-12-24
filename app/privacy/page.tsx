import type { Metadata } from "next";
import Link from "next/link";
import { IconaIndietro } from "@/components/icone";
import { Marchio } from "@/components/marchio";
import { utente } from "@/lib/supabase";

export const metadata: Metadata = { title: "Privacy" };

const SEZIONI = [
  {
    t: "Cosa salviamo",
    p: "Email e password cifrata. I pasti con alimenti, quantità, nutrienti, voto e una miniatura delle foto: la foto originale non viene salvata. Se li indichi, anche nome, fascia d’età, sesso biologico, zone da seguire e sensibilità alimentari: servono a tarare le stime e puoi toglierli quando vuoi.",
  },
  {
    t: "Chi legge i pasti",
    p: "Se scegli o scrivi cibi che l’archivio conosce, il pasto non esce dal nostro server. Se aggiungi una foto, o parole che l’archivio non conosce, testo e foto vengono inviati a Claude, l’AI di Anthropic, attraverso Vercel. Non inviamo la tua email né il tuo profilo. Anthropic può conservare le richieste fino a 30 giorni per motivi di sicurezza. Non fotografare persone o documenti.",
  },
  {
    t: "Dove stanno i dati",
    p: "Il sito è ospitato da Vercel, account e diario stanno in un database Supabase. Le regole del database fanno leggere e modificare a ogni account solo le proprie righe.",
  },
  {
    t: "Cosa resta sul dispositivo",
    p: "Il cookie che ti tiene collegato, il piatto che stai componendo finché non chiudi la scheda e la scelta sul movimento. Nessuna pubblicità e nessun tracciamento.",
  },
  {
    t: "Portare via i dati",
    p: "Da Profilo, in «Esporta il diario», scarichi tutti i pasti in CSV o una copia completa in JSON.",
  },
  {
    t: "Cancellare tutto",
    p: "Da Profilo puoi eliminare l’account: pasti, miniature, preferenze e credenziali spariscono subito dal database e non si recuperano.",
  },
];

export default async function Privacy() {
  const dentro = await utente();
  const [href, nome] = dentro ? ["/profilo", "Profilo"] : ["/login", "Accesso"];
  return (
    <div className="pagina min-h-svh pt-[env(safe-area-inset-top)]">
      <main id="contenuto" className="mx-auto max-w-[68rem] px-5 pb-16 sm:px-8">
        <div className="pt-2">
          <Marchio href={dentro ? "/cibi" : "/login"} />
        </div>
        <Link href={href} className="mt-2 -ml-2 inline-flex min-h-11 items-center gap-0.5 rounded-xl pr-3 pl-0.5 font-semibold text-testo-2 hover:text-testo">
          <IconaIndietro className="size-5" />
          {nome}
        </Link>
        <h1 className="text-[1.875rem] sm:text-4xl">Privacy</h1>
        <div className="mt-6 grid gap-x-10 gap-y-7 md:grid-cols-2">
          {SEZIONI.map(({ t, p }) => (
            <section key={t}>
              <h2 className="text-lg">{t}</h2>
              <p className="mt-1.5 text-testo-2">{p}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
