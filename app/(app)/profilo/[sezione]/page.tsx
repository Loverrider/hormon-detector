import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModuloDati, ModuloMovimento, ModuloPassword, ModuloPorzioni, ModuloPromemoria, ModuloSensibilita, ModuloSessioni, ModuloZone } from "@/components/moduli-profilo";
import { Testata } from "@/components/testata";
import { GroupedList, ListRow } from "@/components/ui/grouped-list";
import { giorno, nomeGiorno, ora } from "@/lib/date";
import { conteggi } from "@/lib/pasti";
import { profilo, richiediUtente } from "@/lib/supabase";

const SEZIONI = {
  dati: "Età e sesso biologico",
  zone: "Zone da seguire",
  sensibilita: "Sensibilità alimentari",
  password: "Password",
  sessioni: "Sessioni",
  porzioni: "Porzioni",
  promemoria: "Promemoria pasti",
  movimento: "Movimento",
  esporta: "Esporta il diario",
} as const;
type Sezione = keyof typeof SEZIONI;
const quale = (x: string): Sezione | null => (Object.hasOwn(SEZIONI, x) ? (x as Sezione) : null);

export async function generateMetadata({ params }: PageProps<"/profilo/[sezione]">): Promise<Metadata> {
  const s = quale((await params).sezione);
  return { title: s ? SEZIONI[s] : "Profilo" };
}

export default async function SezioneProfilo({ params }: PageProps<"/profilo/[sezione]">) {
  const s = quale((await params).sezione);
  await richiediUtente();
  if (!s) notFound();
  return (
    <main id="contenuto" className="mx-auto max-w-xl">
      <Testata titolo={SEZIONI[s]} indietro={{ href: "/profilo", nome: "Profilo" }} />
      <Contenuto s={s} />
    </main>
  );
}

async function Contenuto({ s }: { s: Sezione }) {
  switch (s) {
    case "dati":
      return <ModuloDati p={await profilo()} />;
    case "zone":
      return <ModuloZone zone={(await profilo()).zone} />;
    case "sensibilita":
      return <ModuloSensibilita sensibilita={(await profilo()).sensibilita} />;
    case "porzioni":
      return <ModuloPorzioni porzioni={(await profilo()).porzioni} />;
    case "password":
      return <ModuloPassword email={(await richiediUtente()).email} />;
    case "promemoria":
      return <ModuloPromemoria />;
    case "movimento":
      return <ModuloMovimento />;
    case "sessioni": {
      const { dal } = await richiediUtente();
      return (
        <div className="grid gap-6">
          <GroupedList nota="Usa il pulsante se hai fatto l’accesso da un telefono che non hai più, o da un computer non tuo.">
            <ListRow titolo="Questo dispositivo" sotto={dal ? `Accesso: ${nomeGiorno(giorno(dal)).toLowerCase()} alle ${ora(dal)}` : undefined} valore={<span className="text-pos">Attiva</span>} />
          </GroupedList>
          <ModuloSessioni />
        </div>
      );
    }
    case "esporta": {
      const { pasti } = await conteggi();
      return pasti === 0 ? (
        <GroupedList>
          <ListRow href="/pasto" titolo="Il diario è vuoto" sotto="Salva un pasto e qui potrai scaricarlo" />
        </GroupedList>
      ) : (
        <GroupedList nota="Le miniature delle foto non sono comprese.">
          <ListRow href="/api/esporta?formato=csv" scarica titolo="Foglio di calcolo" sotto={`${pasti === 1 ? "1 riga" : `${pasti} righe`}, una per pasto`} valore="CSV" />
          <ListRow href="/api/esporta?formato=json" scarica titolo="Copia completa" sotto="Profilo, alimenti, nutrienti e ormoni" valore="JSON" />
        </GroupedList>
      );
    }
  }
}
