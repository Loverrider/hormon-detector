import type { Metadata } from "next";
import { Dock, Marchio, Testata } from "@/components/nav";
import { Piede } from "@/components/piede";
import { HORMONE_ORDER, HORMONES, PROVA_LABEL } from "@/lib/content";
import { utente } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Gli ormoni",
  description: "Cosa fanno 10 ormoni al tuo aspetto, cosa li alza, cosa li abbassa e quanto sono solide le prove.",
};

export default async function Ormoni() {
  const u = await utente();
  return (
    <>
      {u ? <Dock /> : <Testata />}
      <main className={`mx-auto max-w-6xl px-5 sm:px-8 ${u ? "pb-32 sm:pt-24 sm:pb-8" : "pb-8"}`}>
        {u && (
          <div className="flex h-16 items-center sm:hidden">
            <Marchio href="/app" />
          </div>
        )}
        <h1 className="pt-4 text-4xl sm:pt-8 sm:text-6xl">I 10 ormoni del tuo look</h1>
        <p className="mt-4 max-w-2xl text-lg text-testo-2">
          Cosa fanno, cosa li muove a tavola e quanto ne siamo sicuri. Dove le prove sono deboli, lo trovi scritto.
        </p>
        <nav aria-label="Vai a un ormone" className="mt-8 flex flex-wrap gap-2">
          {HORMONE_ORDER.map((id) => (
            <a key={id} href={`#${id}`} className="pillola">
              {HORMONES[id].nome}
            </a>
          ))}
        </nav>
        <div className="mt-8 grid gap-6">
          {HORMONE_ORDER.map((id) => {
            const h = HORMONES[id];
            return (
              <article key={id} id={id} className="vetro scroll-mt-28 p-5 sm:p-8 lg:p-10">
                <h2 className="text-2xl sm:text-3xl">{h.nome}</h2>
                <p className="mt-1 text-testo-3">{h.breve}.</p>
                <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-14">
                  <div>
                    <p>{h.spiega}</p>
                    {h.mito && (
                      <div className="incavo mt-6 p-5">
                        <p className="text-testo-2">
                          <span className="font-semibold text-testo">Si dice:</span> {h.mito.falso}
                        </p>
                        <p className="mt-2">
                          <span className="font-semibold">In realtà:</span> {h.mito.vero}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="grid gap-6">
                    <div className="grid grid-cols-2 gap-6">
                      {[
                        { t: "Lo alzano", l: h.alza },
                        { t: "Lo abbassano", l: h.abbassa },
                      ].map(({ t, l }) => (
                        <div key={t}>
                          <h3 className="mb-2 text-base">{t}</h3>
                          <ul className="grid gap-1.5 text-testo-2">
                            {l.map((x) => (
                              <li key={x}>{x}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div>
                      <h3 className="mb-2 text-base">{PROVA_LABEL[h.prova]}</h3>
                      <p className="text-testo-2">{h.nota}</p>
                      {h.fonti.length > 0 && (
                        <ul className="mt-2">
                          {h.fonti.map((f) => (
                            <li key={f.url}>
                              <a
                                href={f.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-block py-1 underline decoration-white/35 underline-offset-4 hover:decoration-white"
                              >
                                {f.titolo}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>
      {!u && <Piede />}
    </>
  );
}
