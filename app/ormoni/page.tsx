import type { Metadata } from "next";
import { CercaCibo } from "@/components/cerca-cibo";
import { Marchio } from "@/components/marchio";
import { SchedaOrmone } from "@/components/scheda-ormone";
import { HORMONE_ORDER } from "@/lib/content";
import { utente } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Cibi e ormoni",
  description: "Quali cibi alzano e quali abbassano 10 ormoni, con le fonti.",
};

export default async function Ormoni() {
  return (
    <main className="mx-auto max-w-6xl px-5 sm:px-8">
      <Marchio href={(await utente()) ? "/app" : "/"} />
      <h1 className="mb-6 pt-4 text-4xl sm:pt-8 sm:text-5xl">Quali ormoni muove un cibo</h1>
      <CercaCibo />
      <h2 className="mt-20 mb-2 text-3xl sm:text-4xl">Quali cibi muovono un ormone</h2>
      <ul className="divide-y divide-filo">
        {HORMONE_ORDER.map((id) => (
          <SchedaOrmone key={id} id={id} />
        ))}
      </ul>
    </main>
  );
}
