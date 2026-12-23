import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Accesso } from "@/components/accesso";
import { Marchio } from "@/components/marchio";
import { utente } from "@/lib/supabase";

export const metadata: Metadata = { title: "Accedi" };

export default async function Login({ searchParams }: PageProps<"/login">) {
  if (await utente()) redirect("/app");
  const { nuovo } = await searchParams;
  return (
    <main className="mx-auto max-w-6xl px-5 sm:px-8">
      <Marchio />
      <div className="entra mx-auto max-w-sm pt-4 sm:pt-12">
        <h1 className="mb-6 text-4xl">Il tuo diario</h1>
        <Accesso key={String(nuovo)} nuovo={nuovo === "1"} />
      </div>
    </main>
  );
}
