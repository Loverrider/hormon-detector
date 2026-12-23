import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Ambiente } from "@/components/ambiente";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: { default: "Hormon Detector", template: "%s · Hormon Detector" },
  description:
    "Scrivi o fotografa un pasto e scopri come muove i tuoi ormoni e cosa cambia su viso, pelle, mascella e muscoli.",
};

export const viewport: Viewport = { themeColor: "#050607", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={archivo.variable}>
      <body>
        <Ambiente>{children}</Ambiente>
      </body>
    </html>
  );
}
