"use client";

import { animate } from "motion";
import { useEffect, useId, useRef } from "react";
import { colore, daPunteggio } from "@/lib/colore";

const ONDA =
  "M0 12 C 25 0 75 0 100 12 S 175 24 200 12 S 275 0 300 12 S 375 24 400 12 S 475 0 500 12 S 575 24 600 12 V 260 H 0 Z";

/** Il punteggio come liquido in una sfera di vetro: livello e colore sono il dato. */
export function Goccia({ punteggio, className = "" }: { punteggio: number; className?: string }) {
  const id = useId();
  const numero = useRef<HTMLSpanElement>(null);
  const prima = useRef(0);

  useEffect(() => {
    const el = numero.current;
    if (!el) return;
    const fermo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = animate(prima.current, punteggio, {
      duration: fermo ? 0 : 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        prima.current = v;
        el.textContent = String(Math.round(v));
      },
    });
    return () => a.stop();
  }, [punteggio]);

  const c = colore(daPunteggio(punteggio));
  // Il liquido va da quasi vuoto (0) a quasi pieno (100) senza toccare i bordi.
  const y = 186 - punteggio * 1.72;

  return (
    <div className={`relative aspect-square ${className}`} role="img" aria-label={`Punteggio ${punteggio} su 100`}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <defs>
          <clipPath id={`${id}c`}>
            <circle cx="100" cy="100" r="94" />
          </clipPath>
          <radialGradient id={`${id}v`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.72" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.93" stopColor="#fff" stopOpacity="0.09" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.28" />
          </radialGradient>
          <linearGradient id={`${id}l`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.32" />
          </linearGradient>
        </defs>
        <circle
          cx="100" cy="104" r="90" fill={c} opacity="0.42"
          style={{ filter: "blur(26px)", transition: "fill 1.2s" }}
        />
        <circle cx="100" cy="100" r="94" fill="#0a0c0e" fillOpacity="0.72" />
        <g clipPath={`url(#${id}c)`}>
          <g style={{ transform: `translateY(${y}px)`, transition: "transform 1.4s var(--ease-liquido)" }}>
            <path d={ONDA} className="onda lenta" fill={c} opacity="0.42" style={{ transition: "fill 1.2s" }} transform="translate(0 -5)" />
            <path d={ONDA} className="onda" fill={c} opacity="0.94" style={{ transition: "fill 1.2s" }} />
          </g>
          <rect width="200" height="200" fill={`url(#${id}s)`} />
        </g>
        <circle cx="100" cy="100" r="94" fill={`url(#${id}v)`} />
        <circle cx="100" cy="100" r="93.5" fill="none" stroke="#fff" strokeOpacity="0.22" />
        <g fill="none" stroke={`url(#${id}l)`} strokeLinecap="round" style={{ filter: "blur(1.2px)" }}>
          <path d="M24 70 A 82 82 0 0 1 118 20" strokeWidth="5" />
          <path d="M176 130 A 82 82 0 0 1 128 177" strokeWidth="3" opacity="0.6" />
        </g>
      </svg>
      <div className="largo absolute inset-0 grid place-items-center" aria-hidden>
        <span
          ref={numero}
          className="text-[clamp(3rem,34cqw,5.5rem)] tabular-nums"
          style={{ textShadow: "0 2px 18px rgb(0 0 0 / 0.55)" }}
        >
          {punteggio}
        </span>
      </div>
    </div>
  );
}
