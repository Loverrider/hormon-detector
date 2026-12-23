import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Ingresso, type Esempio } from "@/components/ingresso";
import { FOODS, leggiTesto } from "@/lib/foods";
import { analizza } from "@/lib/engine";
import { dopoAccesso } from "@/lib/percorsi";
import { utente } from "@/lib/supabase";

export const metadata: Metadata = {
  title: { absolute: "Hormon Detector: l’analisi dei pasti che ti si legge in faccia" },
};

/** Tre pasti veri, calcolati qui dallo stesso motore dell'app: al browser arrivano solo i risultati. */
const ESEMPI: Esempio[] = [
  { nome: "Ramen e cola", testo: "ramen e una lattina di cola" },
  { nome: "Carbonara", testo: "carbonara" },
  { nome: "Salmone e riso", testo: "salmone, riso integrale, spinaci, olio" },
].map(({ nome, testo }) => {
  const a = analizza(leggiTesto(testo)!.nutrienti, "cena");
  return { nome, punteggio: a.punteggio, valori: Object.fromEntries(a.aree.map((x) => [x.id, x.valore])) };
});

export default async function Login({ searchParams }: PageProps<"/login">) {
  const { nuovo, da } = await searchParams;
  const dopo = dopoAccesso(da);
  if (await utente()) redirect(dopo);
  return <Ingresso esempi={ESEMPI} cibi={FOODS.length} nuovo={nuovo === "1"} da={dopo} />;
}
