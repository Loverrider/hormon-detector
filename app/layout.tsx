import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { Barra } from "@/components/barra";
import { utente } from "@/lib/supabase";
import "./globals.css";

const testo = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-testo" });

export const metadata: Metadata = {
  title: { default: "Hormon Detector", template: "%s · Hormon Detector" },
  description: "Scrivi un pasto: vedi quali ormoni muove e cosa cambia su viso, pelle e muscoli.",
};

export const viewport: Viewport = { themeColor: "#0a0a0b", viewportFit: "cover" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={testo.variable}>
      <body>
        {/* La barra sta fuori dalla pagina: il suo vetro rifrange una copia di #pagina. */}
        <div id="pagina">{children}</div>
        <Barra utente={(await utente()) !== null} />
      </body>
    </html>
  );
}
