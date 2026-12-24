import { Avvisi } from "@/components/avvisi";
import { Marchio } from "@/components/marchio";
import { LiquidGlassTabBar } from "@/components/ui/liquid-glass-tab-bar";

/**
 * La cornice delle cinque sezioni. Qui non si aspetta niente, così ogni pagina mostra subito il suo scheletro:
 * chi non ha fatto l'accesso l'ha già fermato proxy.ts, e ogni pagina lo ricontrolla con richiediUtente().
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className="pagina pt-[env(safe-area-inset-top)] pb-[calc(var(--barra)+2.5rem)]">
        <div className="mx-auto max-w-[68rem] px-5 [--bordo:1.25rem] sm:px-8 sm:[--bordo:2rem]">
          <div className="hidden pt-2 lg:block">
            <Marchio />
          </div>
          {children}
        </div>
      </div>
      <Avvisi />
      <LiquidGlassTabBar />
    </>
  );
}
