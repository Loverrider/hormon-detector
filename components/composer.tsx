"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useDeferredValue, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { analizza, type Sesso } from "@/lib/engine";
import { leggiTesto, PER_NOME, somma, suggerisci } from "@/lib/foods";
import { preparaFoto } from "@/lib/foto";
import { applyManual, EMPTY, MANUALI, type ManualKey, MOMENTI, MOMENTO_LABEL, type Momento, momentoDaOra } from "@/lib/nutrients";
import { MAX_VOCI, nomeProdotto, type Prodotto, type VoceInviata } from "@/lib/pasto";
import { useProdotti } from "@/lib/usa-prodotti";
import { IconaChiudi, IconaFoto, IconaFreccia, IconaMeno, IconaPiu } from "./icone";
import { Punteggio, Striscia } from "./punteggio";
import { valoriDi } from "./risultato";
import { Scansione } from "./scansione";

type Correzione = { id: string; testo: string; momento: Momento; miniatura: string | null };

const mai = () => () => {};
const PROVE = ["Cappuccino e cornetto", "Carbonara e un calice di vino", "Pollo 150 g, riso e zucchine"];

/** L'ultimo cibo che si sta scrivendo: quello che segue l'ultima virgola, "e", "con" o a capo. */
function ultimoPezzo(testo: string): { prima: string; pezzo: string } {
  const m = /^([\s\S]*(?:[,;+\n]|\se\s|\scon\s))?([^,;+\n]*)$/i.exec(testo);
  const pezzo = (m?.[2] ?? "").replace(/^\s*[\d.,/]*\s*(?:g|gr|kg|ml|cl|etti|etto)?\s+/i, "").trim();
  return { prima: testo.slice(0, testo.length - (m?.[2] ?? "").length), pezzo };
}

export function Composer({ correzione, sesso, obiettivi }: { correzione?: Correzione; sesso: Sesso; obiettivi: string[] }) {
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const [testo, setTesto] = useState(correzione?.testo ?? "");
  const [foto, setFoto] = useState<{ foto: Blob; miniatura: string } | null>(null);
  const [scelto, setScelto] = useState<Momento | null>(correzione?.momento ?? null);
  // L'ora giusta è quella di chi usa l'app, non quella del server.
  const daOra = useSyncExternalStore<Momento | null>(mai, () => momentoDaOra(new Date().getHours()), () => null);
  const momento = scelto ?? daOra;
  const [manuali, setManuali] = useState<Partial<Record<ManualKey, string>>>({});
  const [grammi, setGrammi] = useState<Record<string, number>>({}); // correzioni a mano, per nome o codice
  const [prodotti, setProdotti] = useState<Prodotto[]>([]);
  const [attesa, setAttesa] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  const letto = useDeferredValue(testo);
  const lettura = useMemo(() => leggiTesto(letto), [letto]);
  const righe = useMemo(
    () =>
      [
        ...(lettura?.voci ?? []).map((v) => ({ chiave: v.nome, nome: v.nome, food: PER_NOME.get(v.nome)!, grammi: v.grammi, codice: undefined as string | undefined })),
        ...prodotti.map((p) => ({ chiave: p.codice, nome: nomeProdotto(p), food: p, grammi: p.porzione, codice: p.codice as string | undefined })),
      ].map((r) => ({ ...r, grammi: grammi[r.chiave] ?? r.grammi })),
    [lettura, prodotti, grammi],
  );
  const attive = righe.filter((r) => r.grammi > 0);
  const ignoti = lettura?.ignoti ?? [];

  const numeri = useMemo(() => {
    const out: Partial<Record<ManualKey, number>> = {};
    for (const [k, v] of Object.entries(manuali)) if (v !== "") out[k as ManualKey] = Number(v.replace(",", "."));
    return out;
  }, [manuali]);
  const inseriti = Object.values(numeri);
  const numeriValidi = inseriti.every((x) => Number.isFinite(x) && x >= 0);

  // Il conto mentre si scrive: stesso motore del risultato, tutto nel browser.
  const a = useMemo(() => {
    const cibi = righe.filter((r) => r.grammi > 0);
    if ((cibi.length === 0 && inseriti.length === 0) || !momento || !numeriValidi) return null;
    const base = cibi.length ? somma(cibi) : EMPTY;
    return analizza(inseriti.length ? applyManual(base, numeri) : base, momento, sesso, obiettivi);
  }, [righe, inseriti.length, numeri, numeriValidi, momento, sesso, obiettivi]);
  const valori = useMemo(() => (a ? valoriDi(a) : null), [a]);

  const { prima, pezzo } = useMemo(() => ultimoPezzo(testo), [testo]);
  const confezionati = useProdotti(pezzo).slice(0, 4);
  const simili = useMemo(() => suggerisci(pezzo, 5), [pezzo]);
  const proposte = simili.filter((f) => !lettura?.voci.some((v) => v.nome === f.nome)).slice(0, 3);

  const servonoAI = Boolean(foto) || ignoti.length > 0;
  const vuoto = !testo.trim() && !foto && inseriti.length === 0 && prodotti.length === 0;

  function completa(nome: string) {
    const inizio = prima.replace(/\s*$/, prima.trim() ? " " : "");
    setTesto(`${inizio}${prima.trim() ? nome.charAt(0).toLowerCase() + nome.slice(1) : nome}, `);
    area.current?.focus();
  }
  function aggiungi(p: Prodotto) {
    setProdotti((l) => (l.some((x) => x.codice === p.codice) ? l : [...l, p]));
    setTesto(prima);
    area.current?.focus();
  }
  function cambia(r: (typeof righe)[number], v: number) {
    if (v <= 0 && r.codice) setProdotti((l) => l.filter((p) => p.codice !== r.codice));
    setGrammi((g) => ({ ...g, [r.chiave]: Math.min(3000, Math.max(0, Math.round(v))) }));
  }

  async function scegliFoto(f: File | undefined) {
    if (!f) return;
    setErrore(null);
    try {
      setFoto(await preparaFoto(f));
    } catch {
      setErrore("Non riesco ad aprirla. Usa una foto JPG, PNG o WebP.");
    }
    if (file.current) file.current.value = "";
  }

  async function invia(e: FormEvent) {
    e.preventDefault();
    if (vuoto || attesa || !momento) return;
    setErrore(null);
    if (!numeriValidi) {
      setErrore("Nelle quantità servono numeri, come 2,5.");
      return;
    }
    const voci: VoceInviata[] = attive
      .slice(0, MAX_VOCI)
      .map((r) => (r.codice ? { codice: r.codice, grammi: r.grammi } : { nome: r.nome, grammi: r.grammi }));
    const dati = new FormData();
    dati.set("testo", testo.replace(/[\s,;]+$/, ""));
    dati.set("momento", momento);
    dati.set("manuali", JSON.stringify(numeri));
    dati.set("voci", JSON.stringify(voci));
    if (correzione) dati.set("correggi", correzione.id);
    if (foto) {
      dati.set("foto", foto.foto, "pasto.jpg");
      dati.set("miniatura", foto.miniatura);
    }
    setAttesa(true);
    try {
      const res = await fetch("/api/analizza", { method: "POST", body: dati });
      const corpo = (await res.json().catch(() => null)) as { id?: string; errore?: string } | null;
      if (res.ok && corpo?.id) {
        router.push(`/app/pasto/${corpo.id}`);
        router.refresh();
        return;
      }
      setErrore(corpo?.errore ?? "Qualcosa è andato storto. Riprova.");
    } catch {
      setErrore("Connessione assente. Controlla la rete e riprova.");
    }
    setAttesa(false);
  }

  return (
    <form onSubmit={invia} aria-busy={attesa} className="grid grid-cols-1 gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] xl:gap-x-24">
      <Striscia punteggio={a?.punteggio ?? null} visibile={a !== null} />
      <fieldset disabled={attesa} className="grid min-w-0 content-start gap-5">
        <div className="campo rounded-3xl p-0">
          <label htmlFor="testo" className="sr-only">
            Cosa hai mangiato
          </label>
          <textarea
            ref={area}
            id="testo"
            value={testo}
            onChange={(e) => setTesto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
            }}
            maxLength={1200}
            rows={2}
            autoComplete="off"
            placeholder="Orecchiette con cime di rapa, una mela e un caffè"
            className="block field-sizing-content max-h-72 min-h-24 w-full resize-none bg-transparent px-5 pt-4 pb-2 text-xl leading-snug outline-none"
          />
          <div className="flex flex-wrap items-center gap-3 px-3 pb-3">
            <input
              ref={file}
              id="foto"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              className="peer sr-only"
              onChange={(e) => scegliFoto(e.target.files?.[0])}
            />
            {foto ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- anteprima locale */}
                <img src={foto.miniatura} alt="La foto scelta" className="h-28 rounded-2xl object-cover" />
                <button
                  type="button"
                  onClick={() => setFoto(null)}
                  aria-label="Togli la foto"
                  className="absolute top-1 right-1 grid size-11 place-items-center rounded-full bg-black/75"
                >
                  <IconaChiudi className="size-4" />
                </button>
              </div>
            ) : (
              <label
                htmlFor="foto"
                className="pillola peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-testo"
              >
                <IconaFoto />
                {correzione?.miniatura ? "Cambia foto" : "Foto del piatto"}
              </label>
            )}
          </div>
        </div>

        {vuoto && (
          <div>
            <p className="mb-2 text-testo-2">Prova con</p>
            <div className="flex flex-wrap gap-2">
              {PROVE.map((t) => (
                <button key={t} type="button" className="pillola" onClick={() => setTesto(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {(proposte.length > 0 || confezionati.length > 0) && (
          <div className="fila" role="group" aria-label="Completa con">
            {proposte.map((f) => (
              <button key={f.nome} type="button" className="pillola" onClick={() => completa(f.nome)}>
                {f.nome}
              </button>
            ))}
            {confezionati.map((p) => (
              <button key={p.codice} type="button" className="pillola max-w-full" onClick={() => aggiungi(p)}>
                <span className="truncate">{p.nome}</span>
                {p.marca && <span className="truncate text-testo-3">{p.marca}</span>}
              </button>
            ))}
          </div>
        )}

        {attive.length > 0 && (
          <ul className="divide-y divide-filo border-y border-filo" aria-label="Cosa ho letto">
            {attive.map((r) => {
              const passo = r.grammi < 60 ? 5 : r.grammi < 200 ? 10 : 25;
              return (
                <li key={r.chiave} className="flex items-center gap-3 py-2">
                  <span className="min-w-0 flex-1 leading-snug font-semibold [overflow-wrap:anywhere]">{r.nome}</span>
                  <button type="button" className="tasto" aria-label={`Meno ${r.nome}`} onClick={() => cambia(r, r.grammi - passo)}>
                    <IconaMeno />
                  </button>
                  <label className="flex items-baseline gap-1">
                    <span className="sr-only">Grammi di {r.nome}</span>
                    <input
                      inputMode="numeric"
                      autoComplete="off"
                      className="h-11 w-11 bg-transparent text-right font-semibold tabular-nums outline-none focus:underline focus:decoration-2 focus:underline-offset-4"
                      value={r.grammi}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => {
                        const v = Number(e.target.value.replace(/\D/g, ""));
                        if (v > 0) cambia(r, v);
                      }}
                    />
                    <span className="text-testo-3">g</span>
                  </label>
                  <button type="button" className="tasto" aria-label={`Più ${r.nome}`} onClick={() => cambia(r, r.grammi + passo)}>
                    <IconaPiu />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {ignoti.length > 0 && (
          <p className="text-testo-2">
            Non in archivio: <span className="font-semibold text-testo">{ignoti.slice(0, 4).join(", ")}</span>. Ci pensa l’AI
            quando premi Analizza.
          </p>
        )}

        <div role="radiogroup" aria-label="Momento del pasto" className="flex flex-wrap gap-2">
          {MOMENTI.map((m) => (
            <label key={m} className="pillola">
              <input type="radio" name="momento" className="sr-only" checked={momento === m} onChange={() => setScelto(m)} />
              {MOMENTO_LABEL[m]}
            </label>
          ))}
        </div>

        <details className="border-y border-filo">
          <summary className="flex min-h-14 items-center gap-2 font-semibold">
            Valori dall’etichetta
            {inseriti.length > 0 && <span className="font-normal text-testo-2">{inseriti.length === 1 ? "1 inserito" : `${inseriti.length} inseriti`}</span>}
            <IconaFreccia className="freccia ml-auto size-5" />
          </summary>
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 px-0.5 pt-1 pb-6 sm:grid-cols-3">
            {MANUALI.map(({ key, label, unit, hint }) => (
              <label key={key} className="block">
                <span className="mb-1.5 block text-testo-2">{label}</span>
                <span className="relative block">
                  <input
                    inputMode="decimal"
                    autoComplete="off"
                    className="campo pr-12 tabular-nums"
                    value={manuali[key] ?? ""}
                    onChange={(e) => setManuali((v) => ({ ...v, [key]: e.target.value.replace(/[^\d.,]/g, "") }))}
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 grid place-items-center text-testo-3">{unit}</span>
                </span>
                {hint && <span className="mt-1 block text-sm text-testo-3">{hint}</span>}
              </label>
            ))}
          </div>
        </details>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="submit" className="btn btn-pieno max-sm:w-full" disabled={vuoto || attesa}>
            {attesa ? (foto ? "Leggo la foto" : "Un attimo") : correzione ? "Ricalcola" : "Analizza il pasto"}
          </button>
          <p role="status" className="text-testo-2">
            {attesa && servonoAI && "Legge l’AI: qualche secondo."}
          </p>
        </div>
        {errore && (
          <p role="alert" className="flex gap-3">
            <span className="mt-[0.45em] size-2.5 shrink-0 rounded-full bg-neg" aria-hidden />
            {errore}
          </p>
        )}
      </fieldset>

      <aside aria-label="Voto mentre scrivi" className="lg:sticky lg:top-6 lg:self-start">
        <div className="max-lg:mx-auto max-lg:max-w-sm">
          <Scansione valori={valori} />
        </div>
        <div className="mt-5 min-h-[9.5rem] max-lg:hidden">
          {a ? (
            <Punteggio punteggio={a.punteggio} />
          ) : (
            <p className="mx-auto max-w-xs text-center text-testo-2">
              {foto ? "Con la foto il voto arriva dopo la lettura." : "Il volto cambia mentre scrivi."}
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}
