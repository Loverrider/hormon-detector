import { Dock, Marchio } from "@/components/nav";
import { richiediUtente } from "@/lib/supabase";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  await richiediUtente();
  return (
    <>
      <Dock />
      <div className="mx-auto max-w-6xl px-5 pb-32 sm:px-8 sm:pt-24 sm:pb-16">
        <div className="flex h-16 items-center sm:hidden">
          <Marchio href="/app" />
        </div>
        {children}
      </div>
    </>
  );
}
