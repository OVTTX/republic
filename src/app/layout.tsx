import type { Metadata, Viewport } from "next";
import {
  Albert_Sans,
  Instrument_Serif,
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const albertSans = Albert_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-albert-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Republic. — Prédio. Condô.",
  description:
    "Transforme seu condomínio num país desenvolvido e organizado. Gestão moderna de acesso, encomendas, eventos, ocorrências e comunicação.",
  applicationName: "Republic",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Republic",
  },
};

export const viewport: Viewport = {
  themeColor: "#010359",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${albertSans.variable} ${instrumentSerif.variable} ${cormorant.variable} ${jakarta.variable}`}
    >
      <body className="font-sans antialiased bg-[#03051e] text-white selection:bg-blue-400/30 selection:text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
