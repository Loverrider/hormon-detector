import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Accesso } from "@/components/accesso";
import { Marchio } from "@/components/nav";
import { utente } from "@/lib/supabase";

export const metadata: Metadata = { title: "Accedi" };

export default async function Login({ searchParams }: PageProps<"/login">) {
  if (await utente()) redirect("/app");
  const { nuovo } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 pb-16 sm:px-8">
      <div className="flex h-20 items-center">
        <Marchio />
      </div>
      <div className="entra grid flex-1 place-items-center">
        <div className="flex w-full flex-col items-center">
          <h1 className="mb-8 max-w-md text-center text-4xl">Il tuo diario ormonale</h1>
          <Accesso nuovo={nuovo === "1"} />
        </div>
      </div>
    </main>
  );
}
