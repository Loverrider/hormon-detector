import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";

const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mona" });

export const metadata: Metadata = {
  title: { default: "Hormon Detector", template: "%s · Hormon Detector" },
  description: "Scrivi un pasto: vedi quali ormoni muove e cosa cambia su viso, pelle, capelli e muscoli.",
};

export const viewport: Viewport = { themeColor: "#1b1c20", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={mona.variable}>
      <body>
        <a href="#contenuto" className="salta btn btn-pieno">
          Vai al contenuto
        </a>
        {children}
      </body>
    </html>
  );
}
