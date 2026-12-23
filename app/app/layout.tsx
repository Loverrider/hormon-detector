import { Barra } from "@/components/barra";
import { Marchio } from "@/components/marchio";
import { richiediUtente } from "@/lib/supabase";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  await richiediUtente();
  return (
    <>
      <div className="pagina pb-[calc(8rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-[80rem] px-5 sm:px-8">
          <Marchio />
          {children}
        </div>
      </div>
      <Barra />
    </>
  );
}
