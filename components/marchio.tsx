import Link from "next/link";

/** Il segno: tre linee di livello, come sul volto. */
export function Segno({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      <path d="M14 2.500c6.400 0 9.700 4.400 9.700 10.200C23.700 19.500 19 25.500 14 25.500S4.300 19.500 4.300 12.700C4.300 6.900 7.600 2.500 14 2.500Z" opacity=".45" />
      <path d="M14 7c4 0 5.900 2.600 5.900 6.200 0 4.300-2.800 8-5.900 8s-5.900-3.700-5.900-8C8.100 9.600 10 7 14 7Z" opacity=".75" />
      <path d="M14 11.300c1.700 0 2.500 1 2.500 2.500 0 1.700-1.200 3.200-2.500 3.200s-2.500-1.500-2.500-3.200c0-1.500.8-2.500 2.500-2.500Z" />
    </svg>
  );
}

export function Marchio({ href = "/cibi" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex h-14 items-center gap-2.5 text-[1.0625rem] font-bold tracking-tight whitespace-nowrap font-stretch-[112%]">
      <Segno />
      Hormon Detector
    </Link>
  );
}
