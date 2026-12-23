import Link from "next/link";

export function Marchio({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex h-16 items-center text-lg font-bold tracking-tight whitespace-nowrap">
      Hormon Detector
    </Link>
  );
}
