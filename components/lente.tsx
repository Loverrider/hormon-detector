"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";

const BORDO = 20; // quanto è largo il bordo che piega la luce, in px
const FORZA = 46;

/** Mappa di spostamento: al centro neutra, ai bordi spinge i pixel verso l'interno. */
function mappa(w: number, h: number, r: number): string | null {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  if (!x) return null;
  const img = x.createImageData(w, h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      // Distanza con segno dal bordo di un rettangolo arrotondato, e sua normale.
      const px = i + 0.5 - w / 2;
      const py = j + 0.5 - h / 2;
      const qx = Math.abs(px) - (w / 2 - r);
      const qy = Math.abs(py) - (h / 2 - r);
      const mx = Math.max(qx, 0);
      const my = Math.max(qy, 0);
      const lung = Math.hypot(mx, my);
      const dentro = -(lung + Math.min(Math.max(qx, qy), 0) - r);
      const nx = lung > 0 ? (mx / lung) * Math.sign(px) : qx > qy ? Math.sign(px) : 0;
      const ny = lung > 0 ? (my / lung) * Math.sign(py) : qx > qy ? 0 : Math.sign(py);
      const t = Math.min(1, Math.max(0, 1 - dentro / BORDO));
      const spinta = t * t;
      const k = (j * w + i) * 4;
      img.data[k] = 128 - nx * spinta * 127;
      img.data[k + 1] = 128 - ny * spinta * 127;
      img.data[k + 2] = 128;
      img.data[k + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

/**
 * Vetro che rifrange davvero quello che gli scorre dietro.
 * Solo i browser Chromium accettano un filtro SVG come sfondo: gli altri tengono la sfocatura.
 */
export function Lente({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = `lente${useId().replace(/[^a-z0-9]/gi, "")}`;
  const [m, setM] = useState<{ w: number; h: number; url: string } | null>(null);

  useEffect(() => {
    const el = ref.current;
    const marche = (navigator as { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
    if (!el || !marche?.some((b) => b.brand === "Chromium")) return;
    if (window.matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
    const oss = new ResizeObserver(() => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2);
      const url = mappa(w, h, r);
      if (url) setM({ w, h, url });
    });
    oss.observe(el);
    return () => oss.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`vetro vetro-vivo ${className}`}
      style={m ? { backdropFilter: `url(#${id}) blur(9px) saturate(170%)` } : undefined}
    >
      {m && (
        <svg width="0" height="0" className="absolute" aria-hidden>
          <filter id={id} x="0" y="0" width={m.w} height={m.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={m.url} x="0" y="0" width={m.w} height={m.h} result="mappa" />
            <feDisplacementMap in="SourceGraphic" in2="mappa" scale={FORZA} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
}
