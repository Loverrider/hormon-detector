import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ElencoCibi } from "@/components/elenco-cibi";
import { Testata } from "@/components/testata";
import { esamina, estremi, quantita, type Taratura, type VoceElenco, votoCibo } from "@/lib/cibo";
import { type Food, PER_ID } from "@/lib/foods";
import { cibiDi, eGruppo, GRUPPI, nomeCategoria } from "@/lib/gruppi";
import { nomeProdotto } from "@/lib/piatto";
import { prodotto } from "@/lib/prodotti";
import { contiene, SENSIBILITA, type Sensibilita } from "@/lib/sensibilita";
import { profilo, richiediUtente } from "@/lib/supabase";

const SPECIALI = {
  "voti-bassi": { nome: "Voti più bassi", sotto: "Una porzione ciascuno, dal peggiore. Un pasto si aggiusta anche con quello che ci metti accanto." },
  "voti-alti": { nome: "Voti più alti", sotto: "Una porzione ciascuno, dal migliore." },
  preferiti: { nome: "Preferiti", sotto: "Li trovi anche in Pasto, pronti da aggiungere." },
} as const;
const speciale = (x: string): x is keyof typeof SPECIALI => x in SPECIALI;
const info = (x: string) => (speciale(x) ? SPECIALI[x] : eGruppo(x) ? { nome: GRUPPI[x].nome, sotto: GRUPPI[x].esempi } : null);

export async function generateMetadata({ params }: PageProps<"/cibi/gruppo/[gruppo]">): Promise<Metadata> {
  return { title: info((await params).gruppo)?.nome ?? "Cibi" };
}

const voce = (f: Food, voto: number, sensibili: Sensibilita[]): VoceElenco => {
  const c = contiene(f, sensibili);
  return { id: f.id, nome: f.nome, voto, categoria: f.categoria, sotto: `${quantita(f, f.porzione)}${c.length ? `. Con ${c.map((s) => SENSIBILITA[s].toLowerCase()).join(", ")}` : ""}` };
};

export default async function Gruppo({ params }: PageProps<"/cibi/gruppo/[gruppo]">) {
  const { gruppo } = await params;
  await richiediUtente();
  const testi = info(gruppo);
  if (!testi) notFound();
  const p = await profilo();
  const t: Taratura = { sesso: p.sesso, zone: p.zone, eta: p.eta };

  let voci: VoceElenco[];
  if (gruppo === "preferiti") {
    voci = p.preferiti.flatMap((id) => {
      const f = PER_ID.get(id);
      if (f) return [voce(f, votoCibo(f, t), p.sensibilita)];
      const x = prodotto(id);
      return x ? [{ id, nome: nomeProdotto(x), sotto: `Confezionato, ${x.porzione} g`, voto: esamina(x, x.porzione, t).punteggio, categoria: "confezionato" }] : [];
    });
  } else if (speciale(gruppo)) voci = estremi(t, gruppo === "voti-bassi" ? "bassi" : "alti").map(({ f, voto }) => voce(f, voto, p.sensibilita));
  else voci = eGruppo(gruppo) ? cibiDi(gruppo).map((f) => voce(f, votoCibo(f, t), p.sensibilita)) : [];

  const filtri = eGruppo(gruppo) ? GRUPPI[gruppo].categorie.map((c) => ({ id: c as string, nome: nomeCategoria(c) })) : [];
  return (
    <main id="contenuto" className="max-w-3xl">
      <Testata titolo={testi.nome} sotto={testi.sotto} indietro={{ href: "/cibi", nome: "Cibi" }} />
      {voci.length ? (
        <ElencoCibi voci={voci} filtri={filtri} ordine={gruppo === "voti-bassi" ? "bassi" : "alti"} />
      ) : (
        <div className="gruppo p-5">
          <h2 className="text-xl">Nessun preferito</h2>
          <p className="mt-2 text-testo-2">Apri un cibo e tocca la stella: resta qui e in cima a Pasto.</p>
          <Link href="/cibi" className="btn btn-piano mt-4">
            Sfoglia i cibi
          </Link>
        </div>
      )}
    </main>
  );
}
