"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useActionState, useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { cambiaPassword, eliminaAccount, esci, esciAltrove, recupera, salvaDati, salvaPorzioni, salvaSensibilita, salvaZone, type Stato } from "@/app/actions";
import { avvisa } from "@/lib/avvisi";
import { svuotaBozze } from "@/lib/bozza";
import { FASCE } from "@/lib/engine";
import { SENSIBILITA } from "@/lib/sensibilita";
import { SLOT, SLOT_NOME, SLOT_ORA, type Slot } from "@/lib/slot";
import type { Profilo } from "@/lib/supabase";
import { ZONA_NOME, ZONE_VISO, type ZonaId } from "@/lib/zone";
import { Esito } from "./esito";
import { IconaSpunta } from "./icone";
import { BottomSheet } from "./ui/bottom-sheet";
import { Button } from "./ui/button";
import { GroupedList, ListRow } from "./ui/grouped-list";
import { InputField } from "./ui/input-field";

/** Una voce da scegliere, tutta toccabile: la spunta compare a destra. */
function Opzione({ tipo, nome, valore, titolo, sotto, scelta, cambia }: { tipo: "radio" | "checkbox"; nome: string; valore: string; titolo: string; sotto?: string; scelta?: boolean; cambia?: () => void }) {
  return (
    <li>
      <label className="riga group cursor-pointer has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-testo">
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{titolo}</span>
          {sotto && <span className="block text-[0.9375rem] text-testo-2">{sotto}</span>}
        </span>
        <input type={tipo} name={nome} value={valore} className="sr-only" {...(cambia ? { checked: scelta, onChange: cambia } : { defaultChecked: scelta })} />
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/8 text-transparent group-has-checked:bg-testo group-has-checked:text-nero">
          <IconaSpunta className="size-4" />
        </span>
      </label>
    </li>
  );
}

/** Un modulo del profilo: un pulsante solo, e quando è salvato si torna all'elenco. */
function Modulo({ azione, children, salva = "Salva" }: { azione: (s: Stato, f: FormData) => Promise<Stato>; children: ReactNode; salva?: string }) {
  const router = useRouter();
  const [stato, invia, attesa] = useActionState<Stato, FormData>(azione, null);
  useEffect(() => {
    if (!stato?.ok) return;
    avvisa("Salvato.");
    router.push("/profilo");
  }, [stato, router]);
  return (
    <form action={invia} className="grid grid-cols-1 gap-6">
      {children}
      {stato?.errore && <Esito stato={stato} />}
      <div className="azione azione-piena">
        <Button type="submit" attesa={attesa} className="w-full">
          {salva}
        </Button>
      </div>
    </form>
  );
}

const SESSI = { m: "Uomo", f: "Donna", n: "Non lo dico" } as const;

export function ModuloDati({ p }: { p: Pick<Profilo, "eta" | "sesso"> }) {
  return (
    <Modulo azione={salvaDati}>
      <GroupedList titolo="Sesso biologico" nota="Tara le stime di testosterone ed estradiolo." come="ul">
        {(["m", "f", "n"] as const).map((s) => (
          <Opzione key={s} tipo="radio" nome="sesso" valore={s} titolo={SESSI[s]} scelta={p.sesso === s} />
        ))}
      </GroupedList>
      <GroupedList titolo="Fascia d’età" nota="Sotto i 18 anni la caffeina pesa di più. Dopo i 50 servono più proteine per lo stesso effetto.">
        {FASCE.map((f) => (
          <Opzione key={f} tipo="radio" nome="eta" valore={f} titolo={f === "50+" ? "50 anni o più" : `${f.replace("-", "–")} anni`} scelta={p.eta === f} />
        ))}
        <Opzione tipo="radio" nome="eta" valore="" titolo="Non lo dico" scelta={p.eta === null} />
      </GroupedList>
    </Modulo>
  );
}

const ZONA_SPIEGA: Record<ZonaId, string> = {
  pelle: "Sebo, brufoli, tono",
  viso: "Gonfiore e acqua trattenuta",
  mascella: "Quanto è netta la linea",
  sguardo: "Occhi gonfi e segnati dopo sale, alcol o poco sonno",
  capelli: "Ferro, zinco, proteine, T3",
};

export function ModuloZone({ zone }: { zone: ZonaId[] }) {
  return (
    <Modulo azione={salvaZone}>
      <GroupedList nota="Le zone scelte contano di più nel voto di ogni pasto. Se non ne scegli nessuna contano tutte uguali.">
        {ZONE_VISO.map((z) => (
          <Opzione key={z} tipo="checkbox" nome="zone" valore={z} titolo={z === "sguardo" ? "Occhi (occhiaie)" : ZONA_NOME[z]} sotto={ZONA_SPIEGA[z]} scelta={zone.includes(z)} />
        ))}
      </GroupedList>
    </Modulo>
  );
}

export function ModuloSensibilita({ sensibilita }: { sensibilita: Profilo["sensibilita"] }) {
  return (
    <Modulo azione={salvaSensibilita}>
      <GroupedList nota="In Cibi un avviso segnala gli alimenti che di solito li contengono. Se manca, non vuol dire che il cibo sia sicuro: con un’allergia controlla sempre l’etichetta.">
        {Object.entries(SENSIBILITA).map(([id, nome]) => (
          <Opzione key={id} tipo="checkbox" nome="sensibilita" valore={id} titolo={nome} scelta={sensibilita.includes(id as keyof typeof SENSIBILITA)} />
        ))}
      </GroupedList>
    </Modulo>
  );
}

export function ModuloPorzioni({ porzioni }: { porzioni: Profilo["porzioni"] }) {
  return (
    <Modulo azione={salvaPorzioni}>
      <GroupedList nota="In entrambi i casi puoi cambiare metodo sul singolo alimento.">
        <Opzione tipo="radio" nome="porzioni" valore="ancore" titolo="Misure di casa" sotto="Piatti, pugni, cucchiai, bustine" scelta={porzioni === "ancore"} />
        <Opzione tipo="radio" nome="porzioni" valore="grammi" titolo="Grammi esatti" sotto="Per chi pesa il cibo o legge l’etichetta" scelta={porzioni === "grammi"} />
      </GroupedList>
    </Modulo>
  );
}

export function ModuloPassword({ email }: { email: string }) {
  const [stato, azione, attesa] = useActionState<Stato, FormData>(cambiaPassword, null);
  const [link, chiedi, attende] = useActionState<Stato, FormData>(recupera, null);
  return (
    <div className="grid grid-cols-1 gap-6">
      <form action={azione} noValidate className="grid gap-4 rounded-2xl bg-scheda p-4 shadow-[inset_0_0_0_1px_var(--color-filo)]">
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <InputField etichetta="Password attuale" name="attuale" type="password" autoComplete="current-password" maxLength={72} errore={stato?.errori?.attuale} />
        <InputField etichetta="Nuova password" name="password" type="password" autoComplete="new-password" maxLength={72} errore={stato?.errori?.password} regola="Almeno 8 caratteri. Gli altri dispositivi escono dall’account." />
        <Esito stato={stato} />
        <Button type="submit" attesa={attesa}>
          Cambia password
        </Button>
      </form>
      <form action={chiedi} className="grid gap-3">
        <input type="hidden" name="email" value={email} />
        <p className="px-1 text-testo-2">Non ricordi quella attuale? Ti mandiamo un link per sceglierne una nuova.</p>
        {link?.ok ? (
          <Esito stato={{ ok: `Link inviato a ${email}. Vale un’ora.` }} />
        ) : (
          <>
            <Esito stato={link} />
            <Button type="submit" stile="piano" attesa={attende}>
              Manda il link
            </Button>
          </>
        )}
      </form>
    </div>
  );
}

export function ModuloSessioni() {
  const [stato, azione, attesa] = useActionState<Stato>(esciAltrove, null);
  return (
    <form action={azione} className="grid gap-3">
      <Esito stato={stato} />
      <Button type="submit" stile="piano" attesa={attesa}>
        Esci dagli altri dispositivi
      </Button>
    </form>
  );
}

export function ModuloPromemoria() {
  const [ore, setOre] = useState<Partial<Record<Slot, string>>>({ pranzo: SLOT_ORA.pranzo, cena: SLOT_ORA.cena });
  const scelti = SLOT.filter((s) => ore[s]);
  return (
    <div className="grid grid-cols-1 gap-6">
      <GroupedList nota="Scarichi un file: aprilo e il calendario del telefono ti avvisa ogni giorno a quell’ora. Per smettere, togli l’evento dal calendario.">
        {SLOT.map((s) => (
          <li key={s} className="flex min-h-16 items-center gap-3 px-4 py-2">
            <label className="flex min-h-11 flex-1 items-center gap-3 font-semibold">
              <input type="checkbox" className="spunta" checked={s in ore} onChange={(e) => {
                  const resto = { ...ore, [s]: SLOT_ORA[s] };
                  if (!e.target.checked) delete resto[s];
                  setOre(resto);
                }} />
              {SLOT_NOME[s]}
            </label>
            <input type="time" aria-label={`Ora: ${SLOT_NOME[s]}`} className="campo min-h-11 w-[7.5rem]" value={ore[s] ?? SLOT_ORA[s]} disabled={!(s in ore)} onChange={(e) => setOre((x) => ({ ...x, [s]: e.target.value }))} />
          </li>
        ))}
      </GroupedList>
      {scelti.length > 0 ? (
        <a className="btn btn-pieno" href={`/api/promemoria?${new URLSearchParams(scelti.map((s) => [s, ore[s]!]))}`} download>
          Aggiungi al calendario
        </a>
      ) : (
        <Button disabled>Scegli almeno un pasto</Button>
      )}
    </div>
  );
}

// Il movimento riguarda questo schermo, non l'account: resta nel browser.
const MOVIMENTO = "movimento";
const cambi = new Set<() => void>();
const ascoltaMovimento = (f: () => void) => {
  cambi.add(f);
  return () => void cambi.delete(f);
};
const useMovimento = () => useSyncExternalStore(ascoltaMovimento, () => document.documentElement.dataset.movimento === "ridotto", () => false);

export function ValoreMovimento() {
  return useMovimento() ? "Ridotto" : "Come il dispositivo";
}

export function ModuloMovimento() {
  const ridotto = useMovimento();
  const metti = (r: boolean) => {
    if (r) document.documentElement.dataset.movimento = "ridotto";
    else delete document.documentElement.dataset.movimento;
    try {
      if (r) localStorage.setItem(MOVIMENTO, "ridotto");
      else localStorage.removeItem(MOVIMENTO);
    } catch {
      // Memoria del browser spenta: la scelta vale finché la pagina è aperta.
    }
    cambi.forEach((f) => f());
  };
  return (
    <GroupedList nota="Vale su questo dispositivo, da subito.">
      <Opzione tipo="radio" nome="movimento" valore="dispositivo" titolo="Come il dispositivo" sotto="Segue le impostazioni di sistema" scelta={!ridotto} cambia={() => metti(false)} />
      <Opzione tipo="radio" nome="movimento" valore="ridotto" titolo="Ridotto" sotto="La barra e il volto non si muovono da soli" scelta={ridotto} cambia={() => metti(true)} />
    </GroupedList>
  );
}

/** Uscita ed eliminazione, separate da tutto il resto. */
export function AzioniCritiche({ pasti }: { pasti: number }) {
  const [aperto, setAperto] = useState(false);
  const [esce, avviaUscita] = useTransition();
  const [stato, elimina, attesa] = useActionState<Stato>(async () => {
    svuotaBozze();
    return eliminaAccount();
  }, null);
  return (
    <>
      <GroupedList titolo="Uscita">
        <ListRow
          titolo={esce ? "Uscita in corso…" : "Esci dall’account"}
          freccia={false}
          onClick={() =>
            avviaUscita(async () => {
              svuotaBozze();
              await esci();
            })
          }
        />
        <ListRow critica titolo="Elimina account e tutti i dati" freccia={false} onClick={() => setAperto(true)} aria-haspopup="dialog" />
      </GroupedList>
      <BottomSheet aperto={aperto} chiudi={() => setAperto(false)} titolo="Elimina account">
        <form action={elimina} className="grid gap-4">
          <p>
            {pasti === 0
              ? "Elimini il tuo account e il tuo profilo."
              : pasti === 1
                ? "Elimini il tuo account e l’unico pasto salvato."
                : `Elimini il tuo account e tutti i ${pasti} pasti salvati.`}{" "}
            L’operazione non è reversibile.
          </p>
          {pasti > 0 && (
            <p className="text-testo-2">
              Se vuoi tenerli,{" "}
              <a href="/api/esporta?formato=json" download className="font-semibold text-testo underline underline-offset-4">
                scarica prima il diario
              </a>
              .
            </p>
          )}
          <Esito stato={stato} />
          <div className="grid grid-cols-2 gap-2.5">
            <Button stile="piano" onClick={() => setAperto(false)}>
              Annulla
            </Button>
            <Button type="submit" stile="critico" attesa={attesa}>
              Elimina tutto
            </Button>
          </div>
        </form>
      </BottomSheet>
    </>
  );
}
