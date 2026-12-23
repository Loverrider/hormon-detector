import { Marchio } from "@/components/marchio";
import { richiediUtente } from "@/lib/supabase";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  await richiediUtente();
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <Marchio href="/app" />
      {children}
    </div>
  );
}
