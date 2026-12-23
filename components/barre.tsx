import { colore, conSegno } from "@/lib/colore";
import { HORMONE_ORDER, HORMONES, PROVA_LABEL, testoOrmone } from "@/lib/content";
import { type Causa, giudizio, type HormoneResult } from "@/lib/engine";

/** Barra che parte dal centro: a sinistra negativo, a destra positivo. */
export function Barra({ valore, className = "h-2" }: { valore: number; className?: string }) {
  const a = Math.min(100, Math.abs(valore)) / 2;
  return (
    <div className={`relative w-full rounded-full bg-white/[0.07] ${className}`} aria-hidden>
      <div
        className="absolute inset-y-0"
        style={{
          left: valore < 0 ? `${50 - a}%` : "50%",
          width: `${Math.max(a, 0.8)}%`,
          background: colore(valore),
          borderRadius: valore < 0 ? "99px 0 0 99px" : "0 99px 99px 0",
          boxShadow: `0 0 18px -2px ${colore(valore)}`,
          transition: "left .7s var(--ease-liquido), width .7s var(--ease-liquido), background-color .7s",
        }}
      />
      <div className="absolute inset-y-[-3px] left-1/2 w-px -translate-x-1/2 bg-white/45" />
    </div>
  );
}

const LIVELLO = {
  su: { segno: "↑", testo: "in aumento" },
  giu: { segno: "↓", testo: "in calo" },
  stabile: { segno: "→", testo: "stabile" },
} as const;

export function Cause({ cause }: { cause: Causa[] }) {
  if (cause.length === 0) return null;
  return (
    <ul className="grid gap-1.5">
      {cause.slice(0, 5).map((c) => (
        <li key={c.testo} className="flex items-baseline justify-between gap-4">
          <span className="text-testo-2">{c.testo}</span>
          <span className="flex shrink-0 items-center gap-2 tabular-nums">
            <span className="size-2 rounded-full" style={{ background: colore(c.peso * 2) }} aria-hidden />
            {conSegno(c.peso)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ListaOrmoni({ ormoni, limite }: { ormoni: HormoneResult[]; limite?: number }) {
  const per = Object.fromEntries(ormoni.map((o) => [o.id, o]));
  let ordine = HORMONE_ORDER;
  if (limite) {
    ordine = [...HORMONE_ORDER]
      .sort((a, b) => Math.abs(per[b].valore) - Math.abs(per[a].valore))
      .slice(0, limite);
  }
  return (
    <ul className="divide-y divide-white/[0.07]">
      {ordine.map((id) => {
        const o = per[id];
        const info = HORMONES[id];
        const liv = LIVELLO[o.livello];
        return (
          <li key={id}>
            <details className="group">
              <summary className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2.5 rounded-xl py-4 sm:grid-cols-[18.5rem_1fr_8.5rem_1rem]">
                <span className="flex items-baseline gap-2.5">
                  <span className="font-semibold">{info.nome}</span>
                  <span className="text-sm whitespace-nowrap text-testo-3">
                    <span aria-hidden>{liv.segno}</span> {liv.testo}
                  </span>
                </span>
                <span className="order-3 col-span-2 sm:order-none sm:col-span-1">
                  <Barra valore={o.valore} />
                </span>
                <span className="text-right text-sm whitespace-nowrap sm:text-base">
                  {giudizio(o.valore)}
                </span>
                <svg className="freccia hidden size-4 text-testo-3 sm:block" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </summary>
              <div className="grid gap-6 pb-6 sm:grid-cols-2 sm:gap-10">
                <div>
                  <p className="text-testo-3">{info.breve}.</p>
                  <p className="mt-2">{testoOrmone(id, o.valore)}</p>
                  <p className="mt-3 text-sm text-testo-3">
                    {PROVA_LABEL[info.prova]}. {info.nota}
                  </p>
                </div>
                <div>
                  <p className="mb-2 font-semibold">Perché</p>
                  {o.cause.length ? <Cause cause={o.cause} /> : <p className="text-testo-3">Niente in questo pasto lo muove.</p>}
                </div>
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
