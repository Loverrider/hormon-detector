import type { Metadata } from "next";
import { Identita } from "@/components/identita";
import { AzioniCritiche, ValoreMovimento } from "@/components/moduli-profilo";
import { GroupedList, ListRow } from "@/components/ui/grouped-list";
import { giorno, nomeGiorno, ora } from "@/lib/date";
import { conteggi } from "@/lib/pasti";
import { SENSIBILITA } from "@/lib/sensibilita";
import { emailVerificata, profilo, richiediUtente } from "@/lib/supabase";
import { ZONA_NOME } from "@/lib/zone";

export const metadata: Metadata = { title: "Profilo" };

const SESSI = { m: "uomo", f: "donna", n: "" } as const;

/** Tutto quello che si può regolare, in gruppi: il valore di adesso a destra, un tocco per cambiarlo. */
export default async function PaginaProfilo() {
  const u = await richiediUtente();
  const [p, c, verificata] = await Promise.all([profilo(), conteggi(), emailVerificata()]);
  const dati = [p.eta && `${p.eta.replace("-", "–")} anni`, SESSI[p.sesso]].filter(Boolean).join(", ");
  return (
    <main id="contenuto" className="grid grid-cols-1 gap-x-10 gap-y-7 pt-5 lg:grid-cols-[23rem_minmax(0,1fr)]">
      <div className="min-w-0 lg:sticky lg:top-6 lg:self-start">
        <Identita nome={p.nome} email={u.email} pasti={c.pasti} giorni={c.giorni} letto={ora(new Date())} />
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-7">
        <GroupedList titolo="Profilo biologico e obiettivi">
          <ListRow href="/profilo/dati" titolo="Età e sesso biologico" valore={dati || "Da indicare"} />
          <ListRow href="/profilo/zone" titolo="Zone da seguire" valore={p.zone.length ? p.zone.map((z) => ZONA_NOME[z]).join(", ") : "Tutte"} />
          <ListRow
            href="/profilo/sensibilita"
            titolo="Sensibilità alimentari"
            valore={p.sensibilita.length === 0 ? "Nessuna" : p.sensibilita.length === 1 ? SENSIBILITA[p.sensibilita[0]] : `${p.sensibilita.length} scelte`}
          />
        </GroupedList>
        <GroupedList titolo="Account e sicurezza">
          <ListRow titolo="Email" sotto={u.email} valore={verificata ? <span className="text-pos">Verificata</span> : <span className="text-occhio">Da verificare</span>} />
          <ListRow href="/profilo/password" titolo="Password" sotto="Cambiala o recuperala" />
          <ListRow href="/profilo/sessioni" titolo="Sessioni" valore={u.dal ? `Da ${nomeGiorno(giorno(u.dal)).toLowerCase()}` : "Questo dispositivo"} />
        </GroupedList>
        <GroupedList titolo="Preferenze app">
          <ListRow href="/profilo/porzioni" titolo="Porzioni" valore={p.porzioni === "grammi" ? "Grammi esatti" : "Misure di casa"} />
          <ListRow href="/profilo/promemoria" titolo="Promemoria pasti" valore="Nel calendario" />
          <ListRow href="/profilo/movimento" titolo="Movimento" valore={<ValoreMovimento />} />
        </GroupedList>
        <GroupedList titolo="Dati e privacy">
          <ListRow href="/profilo/esporta" titolo="Esporta il diario" valore="CSV, JSON" />
          <ListRow href="/privacy" titolo="Informativa privacy" />
        </GroupedList>
        <AzioniCritiche pasti={c.pasti} />
      </div>
    </main>
  );
}
