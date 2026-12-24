"use client";

import { type ComponentProps, type ReactNode, useId, useState } from "react";

/** Campo con etichetta sempre visibile, regola prima dell'invio ed errore accanto. */
export function InputField({
  etichetta,
  errore,
  regola,
  accanto,
  type,
  className = "",
  ...input
}: ComponentProps<"input"> & { etichetta: string; errore?: string; regola?: ReactNode; accanto?: ReactNode }) {
  const id = useId();
  const [vedi, setVedi] = useState(false);
  const password = type === "password";
  return (
    <div className={className}>
      <div className="flex min-h-7 items-center justify-between gap-4 pb-1">
        <label htmlFor={id} className="font-semibold">
          {etichetta}
        </label>
        {accanto}
      </div>
      <div className="relative">
        <input
          {...input}
          id={id}
          type={password && vedi ? "text" : type}
          className={`campo ${password ? "pr-[5.75rem]" : ""}`}
          aria-invalid={errore ? true : undefined}
          aria-describedby={[errore && `${id}-errore`, regola && `${id}-regola`].filter(Boolean).join(" ") || undefined}
        />
        {password && (
          <button
            type="button"
            onClick={() => setVedi((v) => !v)}
            aria-pressed={vedi}
            className="absolute inset-y-0 right-0.5 min-w-11 px-3 text-[0.9375rem] font-semibold text-testo-2 hover:text-testo"
          >
            {vedi ? "Nascondi" : "Mostra"}
          </button>
        )}
      </div>
      {errore && (
        <p id={`${id}-errore`} role="alert" className="mt-1.5 text-[0.9375rem] leading-snug text-[#ff7a72]">
          {errore}
        </p>
      )}
      {regola && (
        <div id={`${id}-regola`} className="mt-1.5 text-[0.9375rem] leading-snug text-testo-2">
          {regola}
        </div>
      )}
    </div>
  );
}
