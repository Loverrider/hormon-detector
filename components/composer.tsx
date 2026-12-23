"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState, useSyncExternalStore } from "react";
import { preparaFoto } from "@/lib/foto";
import { MANUALI, type ManualKey, MOMENTI, MOMENTO_LABEL, type Momento, momentoDaOra } from "@/lib/nutrients";
import { IconaChiudi, IconaFoto, IconaFreccia } from "./icone";

type Correzione = { id: string; testo: string; momento: Momento; miniatura: string | null };

const mai = () => () => {};

export function Composer({ correzione }: { correzione?: Correzione }) {
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const [testo, setTesto] = useState(correzione?.testo ?? "");
  const [foto, setFoto] = useState<{ foto: Blob; miniatura: string } | null>(null);
  const [scelto, setScelto] = useState<Momento | null>(correzione?.momento ?? null);
  // L'ora giusta è quella di chi usa l'app, non quella del server.
  const daOra = useSyncExternalStore<Momento | null>(mai, () => momentoDaOra(new Date().getHours()), () => null);
  const momento = scelto ?? daOra;
  const [manuali, setManuali] = useState<Partial<Record<ManualKey, string>>>({});
  const [attesa, setAttesa] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  const inseriti = Object.entries(manuali).filter(([, v]) => v !== "");
  const vuoto = !testo.trim() && !foto && inseriti.length === 0;

  async function scegliFoto(f: File | undefined) {
    if (!f) return;
    setErrore(null);
    try {
      setFoto(await preparaFoto(f));
    } catch {
      setErrore("Non riesco ad aprire questa immagine. Usa una foto JPG, PNG o WebP.");
    }
    if (file.current) file.current.value = "";
  }

  async function invia(e: FormEvent) {
    e.preventDefault();
    if (vuoto || attesa || !momento) return;
    setErrore(null);
    const numeri: Record<string, number> = {};
    for (const [k, v] of inseriti) {
      const x = Number(v.replace(",", "."));
      if (!Number.isFinite(x) || x < 0) {
        setErrore("Controlla le quantità: servono numeri, per esempio 2,5.");
        return;
      }
      numeri[k] = x;
    }
    const dati = new FormData();
    dati.set("testo", testo);
    dati.set("momento", momento);
    dati.set("manuali", JSON.stringify(numeri));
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
    <form onSubmit={invia} className="vetro p-4 sm:p-7" aria-busy={attesa}>
      <fieldset disabled={attesa} className="grid gap-5">
        <div className="incavo focus-within:shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.5)]">
          <label htmlFor="testo" className="sr-only">
            Cosa hai mangiato
          </label>
          <textarea
            id="testo"
            value={testo}
            onChange={(e) => setTesto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
            }}
            maxLength={1200}
            rows={3}
            placeholder="Carbonara e un calice di vino, oppure pollo 150 g, riso 80 g, un cucchiaio d’olio"
            className="block field-sizing-content max-h-72 min-h-28 w-full resize-none bg-transparent px-5 pt-4 pb-2 text-lg outline-none placeholder:text-testo-3"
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
                  className="absolute top-1.5 right-1.5 grid size-9 place-items-center rounded-full bg-black/70"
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
                {correzione?.miniatura ? "Cambia foto" : "Aggiungi una foto"}
              </label>
            )}
          </div>
        </div>

        <div role="radiogroup" aria-label="Momento del pasto" className="flex flex-wrap gap-2">
          {MOMENTI.map((m) => (
            <label key={m} className="pillola">
              <input
                type="radio"
                name="momento"
                className="sr-only"
                checked={momento === m}
                onChange={() => setScelto(m)}
              />
              {MOMENTO_LABEL[m]}
            </label>
          ))}
        </div>

        <details>
          <summary className="flex min-h-11 items-center gap-2 font-semibold">
            Quantità precise
            <span className="font-normal text-testo-3">
              {inseriti.length > 0 ? inseriti.length === 1 ? "1 inserita" : `${inseriti.length} inserite` : "dall’etichetta, se le hai"}
            </span>
            <IconaFreccia className="freccia size-4 text-testo-3" />
          </summary>
          <p className="mt-1 max-w-xl text-testo-2">
            I valori che scrivi qui sostituiscono la stima. Puoi usarli anche da soli, senza testo né foto.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 pb-1 sm:grid-cols-3 lg:grid-cols-5">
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
                  <span className="pointer-events-none absolute inset-y-0 right-4 grid place-items-center text-testo-3">
                    {unit}
                  </span>
                </span>
                {hint && <span className="mt-1 block text-sm text-testo-3">{hint}</span>}
              </label>
            ))}
          </div>
        </details>
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" className="btn btn-pieno max-sm:w-full" disabled={vuoto || attesa}>
          {attesa ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-black/25 border-t-black" aria-hidden />
              {foto ? "Leggo la foto" : "Leggo il pasto"}
            </>
          ) : correzione ? (
            "Ricalcola"
          ) : (
            "Analizza"
          )}
        </button>
        <p role="status" className="text-testo-2">
          {attesa && "Riconosco alimenti e quantità, può volerci qualche secondo."}
        </p>
      </div>
      {errore && (
        <p role="alert" className="mt-4 flex gap-3">
          <span className="mt-[0.45em] size-2.5 shrink-0 rounded-full bg-neg" aria-hidden />
          {errore}
        </p>
      )}
    </form>
  );
}
