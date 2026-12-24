import Link from "next/link";
import type { ReactNode } from "react";
import { IconaAvanti } from "../icone";

/** Gruppo di righe affini, con il titolo in maiuscoletto e una nota facoltativa sotto. */
export function GroupedList({
  titolo,
  accanto,
  nota,
  come: Come = "ul",
  children,
  className = "",
}: {
  titolo?: ReactNode;
  accanto?: ReactNode;
  nota?: ReactNode;
  come?: "ul" | "ol" | "div";
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      {(titolo || accanto) && (
        <div className="flex min-h-7 items-center justify-between gap-4 px-1 pb-2">
          {titolo && <h2 className="titoletto">{titolo}</h2>}
          {accanto}
        </div>
      )}
      <Come className="gruppo">{children}</Come>
      {nota && <p className="px-1 pt-2 text-[0.9375rem] leading-snug text-testo-3">{nota}</p>}
    </section>
  );
}

/** Una riga del gruppo. Con `href` o `onClick` si apre e mostra la freccia; altrimenti è solo un dato. */
export function ListRow({
  href,
  onClick,
  prima,
  titolo,
  sotto,
  valore,
  freccia,
  critica = false,
  scarica,
  ...altro
}: {
  href?: string;
  onClick?: () => void;
  prima?: ReactNode;
  titolo: ReactNode;
  sotto?: ReactNode;
  valore?: ReactNode;
  freccia?: boolean;
  critica?: boolean;
  /** Il collegamento è un file: niente navigazione dell'app. */
  scarica?: boolean;
  "aria-label"?: string;
  "aria-haspopup"?: "dialog";
}) {
  const dentro = (
    <>
      {prima}
      <span className="min-w-0 flex-1">
        <span className={`block font-semibold [overflow-wrap:anywhere] ${critica ? "text-[#ff7a72]" : ""}`}>{titolo}</span>
        {sotto && <span className="block text-[0.9375rem] text-testo-2 [overflow-wrap:anywhere]">{sotto}</span>}
      </span>
      {valore !== undefined && valore !== null && <span className="max-w-[48%] shrink-0 text-right text-testo-2">{valore}</span>}
      {(freccia ?? Boolean(href ?? onClick)) && <IconaAvanti className="-mr-1 size-4 shrink-0 text-testo-3" />}
    </>
  );
  return (
    <li>
      {href ? (
        scarica ? (
          <a {...altro} href={href} download className="riga">
            {dentro}
          </a>
        ) : (
          <Link {...altro} href={href} className="riga">
            {dentro}
          </Link>
        )
      ) : onClick ? (
        <button {...altro} type="button" onClick={onClick} className="riga">
          {dentro}
        </button>
      ) : (
        <div className="riga">{dentro}</div>
      )}
    </li>
  );
}
