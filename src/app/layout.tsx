import type { Metadata, Viewport } from "next";
import "./globals.css";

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
  themeColor: "#000000",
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
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          rel="preconnect"
          href="https://cdn.fontshare.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=clash-display@1&display=swap"
        />
      </head>
      <body className="font-sans antialiased bg-black text-white selection:bg-[#E8FF1F]/25 selection:text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
