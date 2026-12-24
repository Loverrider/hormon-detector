import type { ComponentProps } from "react";

const STILI = { pieno: "btn-pieno", piano: "btn-piano", critico: "btn-critico" } as const;

/** Bottone con tutti gli stati: riposo, passaggio, fuoco, pressione, spento e attesa senza cambiare larghezza. */
export function Button({
  stile = "pieno",
  attesa = false,
  type = "button",
  disabled,
  className = "",
  children,
  ...altro
}: ComponentProps<"button"> & { stile?: keyof typeof STILI; attesa?: boolean }) {
  return (
    <button
      {...altro}
      type={type}
      disabled={disabled || attesa}
      aria-busy={attesa || undefined}
      data-attesa={attesa || undefined}
      className={`btn ${STILI[stile]} ${className}`}
    >
      <span className="btn-testo">{children}</span>
      {attesa && <span className="btn-giro" aria-hidden />}
    </button>
  );
}
