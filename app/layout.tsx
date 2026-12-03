import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import GuideSubtitles from "@/src/features/guide/GuideSubtitles";
import ViewModeSwitch from "@/src/features/viewmode/ViewModeSwitch";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HUMANITY 2046",
  description: "Musée virtuel 3D — Nuit de l'Info",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <GuideSubtitles />
        <ViewModeSwitch />
      </body>
    </html>
  );
}
