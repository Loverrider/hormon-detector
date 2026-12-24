"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { avvisa, chiudiAvviso } from "@/lib/avvisi";
import { aggiungiA, type Bozza, NUOVO, togliBozza, useBozza, VUOTA } from "@/lib/bozza";
import { quantita } from "@/lib/cibo";
import { num } from "@/lib/colore";
import { nomeGiorno, ora as oraDi } from "@/lib/date";
import { leggiTesto, PER_NOME, suggerisci } from "@/lib/foods";
import { preparaFoto } from "@/lib/foto";
import { daInviare, nomeProdotto, type Riga, rigaDaCibo, rigaDaProdotto, totali } from "@/lib/piatto";
import { SLOT, SLOT_NOME, SLOT_ORA, type Slot, slotDaOra } from "@/lib/slot";
import { useProdotti } from "@/lib/usa-prodotti";
import { CampoCerca } from "./campo-cerca";
import { IconaChiudi, IconaFoto, IconaPiu, IconaScintille, IconaStella } from "./icone";
import { Quando } from "./quando";
import { RigaPiatto } from "./riga-piatto";
import { Rifinisci } from "./rifinisci";
import { Sfoglia } from "./sfoglia";
import { Button } from "./ui/button";
import { GroupedList, ListRow } from "./ui/grouped-list";

export type Correzione = { id: string; bozza: Bozza };

/** Per chi inizia: quello che di solito si mangia in quel momento. */
const COMUNI: Record<Slot, string[]> = {
  colazione: ["Caffè", "Cappuccino", "Cornetto", "Yogurt greco", "Pane integrale", "Banana"],
  pranzo: ["Pasta al pomodoro", "Petto di pollo", "Riso bianco", "Insalata", "Pane bianco", "Mela"],
  merenda: ["Mela", "Banana", "Yogurt greco", "Mandorle", "Caffè", "Gelato"],
  cena: ["Salmone", "Pizza margherita", "Minestrone con pasta", "Uova", "Patate", "Insalata"],
};

type Letto = { nome?: string; righe: Riga[]; ignoti: string[]; note?: Bozza["note"] };

/** Pasto in tre passi: quando, cosa c'è nel piatto, e solo se serve le rifiniture. */
export function Compositore({
  oggi,
  adesso,
  slotScelto,
  giornoScelto,
  preferiti,
  recenti,
  grammi,
  correzione,
}: {
  oggi: string;
  adesso: string;
  slotScelto: Slot | null;
  giornoScelto: string | null;
  preferiti: Riga[];
  recenti: Riga[];
  /** Il profilo preferisce scrivere i grammi. */
  grammi: boolean;
  correzione?: Correzione;
}) {
  const router = useRouter();
  const chiave = correzione ? `correggi-${correzione.id}` : NUOVO;
  const [b, cambia] = useBozza(chiave, correzione?.bozza ?? VUOTA);
  const [testo, setTesto] = useState("");
  const [legge, setLegge] = useState<"foto" | "testo" | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [ignoti, setIgnoti] = useState<string[]>([]);
  const [salva, setSalva] = useState(false);
  const [foglio, setFoglio] = useState<"sfoglia" | "rifinisci" | "quando" | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const file = useRef<HTMLInputElement>(null);

  // Arrivando dal Diario con "+ Aggiungi pranzo", giorno e casella dell'indirizzo vincono sul piatto lasciato a metà.
  useEffect(() => {
    if (slotScelto || giornoScelto) cambia((x) => ({ ...x, slot: slotScelto ?? x.slot, giorno: giornoScelto ?? x.giorno, ora: null }));
  }, [slotScelto, giornoScelto, cambia]);

  const slot = b.slot ?? slotScelto ?? slotDaOra(Number(adesso.slice(0, 2)));
  const giorno = b.giorno ?? giornoScelto ?? oggi;
  const diAdesso = giorno === oggi && slot === slotDaOra(Number(adesso.slice(0, 2)));
  // Oggi un pasto non può essere più tardi di adesso, anche se la cena di solito è alle 20.
  const solito = (ora: string) => (diAdesso || (giorno === oggi && SLOT_ORA[slot] > ora) ? ora : SLOT_ORA[slot]);
  const orario = b.ora ?? solito(adesso);

  const cerca = useDeferredValue(testo).trim();
  const cibi = useMemo(() => suggerisci(cerca, 7), [cerca]);
  const prodotti = useProdotti(cerca).slice(0, 4);
  // Più cose insieme, o un nome che non c'è: si divide in ingredienti.
  const frase = cerca.length > 2 && (/[,;+\n\d]|\s(?:e|con)\s/i.test(cerca) || (cibi.length === 0 && prodotti.length === 0));

  const n = useMemo(() => totali(b.righe, b.rifinitura), [b.righe, b.rifinitura]);
  const soloNumeri = b.righe.length === 0 && Object.keys(b.rifinitura.esatti ?? {}).length > 0;

  const metti = (nuove: Riga[], altro: Partial<Bozza> = {}) => {
    setErrore(null);
    cambia((x) => ({ ...aggiungiA(x, nuove), nome: undefined, ...altro }));
  };
  const aggiungi = (r: Riga) => {
    metti([r]);
    setTesto("");
    avvisa(`${r.nome}: nel piatto.`);
  };
  const riga = (i: number, r: Riga | null) => {
    const via = b.righe[i];
    cambia((x) => ({ ...x, nome: undefined, righe: r ? x.righe.map((y, j) => (j === i ? r : y)) : x.righe.filter((_, j) => j !== i) }));
    if (!r) {
      avvisa(`${via.nome}: tolto dal piatto.`, {
        azione: { nome: "Annulla", fai: () => cambia((x) => ({ ...x, righe: [...x.righe.slice(0, i), via, ...x.righe.slice(i)] })) },
      });
    }
  };

  async function dividi(immagine?: { foto: Blob; miniatura: string }) {
    const scritto = immagine ? "" : testo.trim();
    if (!scritto && !immagine) return;
    setErrore(null);
    setIgnoti([]);
    // Se l'archivio riconosce tutto non serve chiedere a nessuno.
    const l = scritto ? leggiTesto(scritto) : null;
    if (l && l.voci.length > 0 && l.ignoti.length === 0) {
      metti(l.voci.map((v) => rigaDaCibo(PER_NOME.get(v.nome)!, v.grammi)));
      setTesto("");
      return;
    }
    setLegge(immagine ? "foto" : "testo");
    try {
      const dati = new FormData();
      dati.set("slot", slot);
      if (scritto) dati.set("testo", scritto);
      if (immagine) dati.set("foto", immagine.foto, "pasto.jpg");
      const res = await fetch("/api/scomponi", { method: "POST", body: dati });
      const x = (await res.json().catch(() => null)) as (Letto & { errore?: string }) | null;
      if (!res.ok || !x?.righe) {
        setErrore(x?.errore ?? "La lettura non è riuscita. Riprova.");
        return;
      }
      const primo = b.righe.length === 0;
      metti(x.righe, { ...(primo && x.nome && { nome: x.nome }), ...(x.note && { note: x.note }), ...(immagine && { miniatura: immagine.miniatura }) });
      setIgnoti(x.ignoti);
      setTesto("");
    } catch {
      setErrore("Connessione assente. Il piatto resta qui: riprova quando torna la rete.");
    } finally {
      setLegge(null);
    }
  }

  async function scegliFoto(f: File | undefined) {
    if (file.current) file.current.value = "";
    if (!f) return;
    try {
      await dividi(await preparaFoto(f));
    } catch {
      setErrore("Non riesco ad aprire la foto. Usa un file JPG, PNG o WebP.");
    }
  }

  function invio(e: FormEvent) {
    e.preventDefault();
    if (frase) void dividi();
    else if (cibi[0]) aggiungi(rigaDaCibo(cibi[0]));
    else if (prodotti[0]) aggiungi(rigaDaProdotto(prodotti[0]));
  }

  async function analizza() {
    if (b.righe.length === 0 && !soloNumeri) {
      setErrore("Il piatto è vuoto: aggiungi almeno un alimento.");
      campo.current?.focus();
      return;
    }
    setSalva(true);
    setErrore(null);
    try {
      const res = await fetch("/api/pasti", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slot, giorno, rifinitura: b.rifinitura, note: b.note, miniatura: b.miniatura,
          ora: b.ora ?? solito(oraDi(new Date())),
          voci: b.righe.map(daInviare),
          ...(b.nome && { nome: b.nome }),
          ...(correzione && { correggi: correzione.id }),
        }),
      });
      const x = (await res.json().catch(() => null)) as { id?: string; errore?: string } | null;
      if (res.ok && x?.id) {
        chiudiAvviso();
        router.push(`/diario/${x.id}?nuovo=1`);
        router.refresh();
        // Si svuota a pagina già cambiata, per non mostrare il piatto vuoto per un attimo.
        setTimeout(() => togliBozza(chiave), 1200);
        return;
      }
      setErrore(x?.errore ?? "Pasto non salvato. Riprova.");
    } catch {
      setErrore("Connessione assente. Il piatto resta qui: riprova quando torna la rete.");
    }
    setSalva(false);
  }

  const preferitiId = new Set(preferiti.map((r) => r.chiave));
  const rapidi = [...preferiti, ...recenti.filter((r) => !preferitiId.has(r.chiave))].slice(0, 16);
  const comuni = rapidi.length === 0;
  const chip = comuni ? COMUNI[slot].flatMap((nome) => PER_NOME.get(nome) ?? []).map((f) => rigaDaCibo(f)) : rapidi;

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <div className="grid-cols-1 content-start gap-6 max-lg:contents lg:grid">
        <div>
          <div role="radiogroup" aria-label="Pasto" className="segmenti">
            {SLOT.map((s) => (
              <label key={s} className="segmento max-[23rem]:text-[0.875rem]">
                <input type="radio" name="slot" className="sr-only" checked={slot === s} onChange={() => cambia((x) => ({ ...x, slot: s, ora: null }))} />
                {SLOT_NOME[s]}
              </label>
            ))}
          </div>
          <button type="button" onClick={() => setFoglio("quando")} aria-haspopup="dialog" className="rimando mt-0.5 -mb-3 px-1">
            {nomeGiorno(giorno)}, {orario}
          </button>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3">
          <form onSubmit={invio}>
            <CampoCerca
              rif={campo}
              testo={testo}
              setTesto={(t) => {
                setTesto(t);
                setErrore(null);
              }}
              etichetta="Cerca un cibo o scrivi il pasto"
              placeholder="Cerca o scrivi il pasto"
              disabled={legge !== null}
              dopo={
                <>
                  <input ref={file} id="foto" type="file" accept="image/*" className="peer sr-only" onChange={(e) => scegliFoto(e.target.files?.[0])} disabled={legge !== null} />
                  <label
                    htmlFor="foto"
                    className="mr-1 grid size-11 shrink-0 place-items-center rounded-xl text-testo-2 peer-focus-visible:outline-2 peer-focus-visible:outline-testo hover:bg-white/8 hover:text-testo"
                  >
                    <IconaFoto className="size-6" />
                    <span className="sr-only">Fotografa il piatto</span>
                  </label>
                </>
              }
            />
          </form>

          {errore && (
            <p role="alert" className="rounded-xl bg-neg/12 px-3.5 py-2.5 text-[0.9375rem] leading-snug text-[#ff9a94]">
              {errore}
            </p>
          )}
          {ignoti.length > 0 && (
            <p role="status" className="rounded-xl bg-occhio/12 px-3.5 py-2.5 text-[0.9375rem] leading-snug text-[#ffc49c]">
              Non riconosciuti: {ignoti.slice(0, 4).join(", ")}. Cercali uno per uno.
            </p>
          )}

          {cerca.length >= 2 && !legge ? (
            <ul className="gruppo" aria-label="Risultati">
              {frase && (
                <li>
                  <button type="button" className="riga" onClick={() => dividi()}>
                    <IconaScintille className="size-6 shrink-0 text-testo-2" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">Dividi in ingredienti</span>
                      <span className="block truncate text-[0.9375rem] text-testo-2">{cerca}</span>
                    </span>
                  </button>
                </li>
              )}
              {cibi.map((f) => (
                <Risultato key={f.id} nome={f.nome} sotto={quantita(f, f.porzione)} aggiungi={() => aggiungi(rigaDaCibo(f))} />
              ))}
              {prodotti.map((p) => (
                <Risultato key={p.codice} nome={nomeProdotto(p)} sotto={`Confezionato, ${num(p.porzione)} g`} aggiungi={() => aggiungi(rigaDaProdotto(p))} />
              ))}
            </ul>
          ) : (
            <div>
              <h2 className="titoletto px-1 pb-2">{comuni ? `Di solito a ${slot}` : "Preferiti e recenti"}</h2>
              <div className="fila lg:flex-wrap">
                {chip.map((r) => (
                  <button key={r.chiave} type="button" className="pillola max-w-[15rem]" onClick={() => aggiungi(r)}>
                    {preferitiId.has(r.chiave) && <IconaStella piena className="size-3.5 shrink-0 text-testo-3" />}
                    <span className="truncate">{r.nome}</span>
                  </button>
                ))}
              </div>
              <ul className="gruppo mt-3">
                <ListRow titolo="Sfoglia categorie" sotto="Tutti i cibi, gruppo per gruppo" onClick={() => setFoglio("sfoglia")} aria-haspopup="dialog" />
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="grid-cols-1 content-start gap-6 max-lg:contents lg:sticky lg:top-6 lg:grid lg:self-start">
        <GroupedList
          titolo="Nel tuo piatto"
          accanto={
            b.righe.length > 0 && (
              <span className="text-[0.9375rem] text-testo-2">
                {b.righe.length === 1 ? "1 alimento" : `${b.righe.length} alimenti`}, {num(n.kcal)} kcal
              </span>
            )
          }
        >
          {b.miniatura && (
            <li className="riga">
              {/* eslint-disable-next-line @next/next/no-img-element -- miniatura locale, data URL */}
              <img src={b.miniatura} alt="" width={48} height={48} className="size-12 shrink-0 rounded-lg object-cover" />
              <span className="flex-1 text-testo-2">Foto del piatto</span>
              <button type="button" className="tasto" aria-label="Togli la foto" onClick={() => cambia((x) => ({ ...x, miniatura: null }))}>
                <IconaChiudi className="size-4.5" />
              </button>
            </li>
          )}
          {b.righe.map((r, i) => (
            <RigaPiatto key={r.chiave} r={r} grammi={grammi} cambia={(x) => riga(i, x)} />
          ))}
          {legge && (
            <>
              <li className="riga text-testo-2" role="status">
                <IconaScintille className="size-6 shrink-0" />
                {legge === "foto" ? "Leggo la foto: qualche secondo." : "Divido il pasto: qualche secondo."}
              </li>
              {[62, 44].map((w) => (
                <li key={w} className="riga" aria-hidden>
                  <span className="attesa h-4" style={{ width: `${w}%` }} />
                  <span className="attesa ml-auto h-11 w-24" />
                </li>
              ))}
            </>
          )}
          {b.righe.length === 0 && !legge && (
            <li className="px-4 py-5 text-testo-2">
              {soloNumeri ? "Nessun alimento: valgono i grammi esatti scritti in Rifinisci." : "Cerca un cibo, tocca un suggerimento o fotografa il piatto. Ogni ingrediente compare qui e si corregge prima di salvare."}
            </li>
          )}
        </GroupedList>

        <ul className="gruppo">
          <ListRow
            titolo="Rifinisci sale, zuccheri e porzioni"
            sotto={b.righe.length || soloNumeri ? `Ora: ${num(n.salt, 1)} g di sale, ${num(n.freeSugar)} g di zuccheri aggiunti` : "Facoltativo: partiamo da una stima"}
            onClick={() => setFoglio("rifinisci")}
            aria-haspopup="dialog"
          />
        </ul>

        <div className="azione max-lg:order-last">
          <Button className="w-full" attesa={salva} disabled={legge !== null} onClick={analizza}>
            Analizza e salva pasto
          </Button>
        </div>
      </div>

      <Sfoglia aperto={foglio === "sfoglia"} chiudi={() => setFoglio(null)} aggiungi={(f) => metti([rigaDaCibo(f)])} dentro={new Set(b.righe.map((r) => r.chiave))} />
      <Rifinisci aperto={foglio === "rifinisci"} chiudi={() => setFoglio(null)} b={b} cambia={cambia} esatti={grammi} />
      <Quando
        aperto={foglio === "quando"}
        chiudi={() => setFoglio(null)}
        oggi={oggi}
        giorno={giorno}
        ora={orario}
        cambia={(g, o) => cambia((x) => ({ ...x, giorno: g, ora: o, slot }))}
      />
    </div>
  );
}

function Risultato({ nome, sotto, aggiungi }: { nome: string; sotto: string; aggiungi: () => void }) {
  return (
    <li>
      <button type="button" className="riga" onClick={aggiungi}>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold [overflow-wrap:anywhere]">{nome}</span>
          <span className="block text-[0.9375rem] text-testo-2">{sotto}</span>
        </span>
        <IconaPiu className="size-5 shrink-0 text-testo-2" />
      </button>
    </li>
  );
}
