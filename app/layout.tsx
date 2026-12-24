import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";

const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mona" });

export const metadata: Metadata = {
  title: { default: "Hormon Detector", template: "%s · Hormon Detector" },
  description: "Scrivi un pasto: vedi quali ormoni muove e cosa cambia su pelle, viso, mascella, occhiaie e capelli.",
};

export const viewport: Viewport = { themeColor: "#1a1b1f", viewportFit: "cover" };

/** La scelta sul movimento vale prima del primo dipinto, senza aspettare il codice dell'app. */
const MOVIMENTO = `try{if(localStorage.getItem("movimento")==="ridotto")document.documentElement.dataset.movimento="ridotto"}catch{}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={mona.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: MOVIMENTO }} />
        <a href="#contenuto" className="salta btn btn-pieno">
          Vai al contenuto
        </a>
        {children}
      </body>
    </html>
  );
}
