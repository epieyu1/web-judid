import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { Suspense } from "react";
import "./tailwind-out.css";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { BagProvider } from "@/components/store/BagContext";
import { BagDrawer } from "@/components/store/BagDrawer";
import { CustomOrderModal } from "@/components/store/CustomOrderModal";
import { BrandStitchIntro } from "@/components/ui/BrandStitchIntro";

const cormorant = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-300-normal.woff2",
      style: "normal",
      weight: "300",
    },
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff2",
      style: "normal",
      weight: "400",
    },
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2",
      style: "normal",
      weight: "500",
    },
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff2",
      style: "italic",
      weight: "400",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
      style: "normal",
      weight: "200 700",
    },
    {
      path: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-italic.woff2",
      style: "italic",
      weight: "200 700",
    },
  ],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://judith-buti.local";
const RAW_GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim();
const GA_ID =
  RAW_GA_ID && /^(G|GT|AW)-[A-Z0-9]+$/i.test(RAW_GA_ID) ? RAW_GA_ID : null;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Judith Buti — Moda Femenina del Caribe · Mingueo, Dibulla",
    template: "%s | Judith Buti",
  },
  description:
    "Boutique femenina en Mingueo, Dibulla (La Guajira). Vestidos, blusas y conjuntos confeccionados en series cortas y sobre tus medidas.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Judith Buti — Moda Femenina del Caribe · Mingueo, Dibulla",
    description:
      "Prendas femeninas en series cortas y bajo encargo a medida. Recorre el perchero y arma tu pedido directo por WhatsApp.",
    type: "website",
    locale: "es_CO",
    images: [
      {
        url: "/images/reales/real-02.avif",
        width: 1000,
        height: 1250,
        alt: "Judith Buti — Colección femenina en Mingueo, Dibulla",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Judith Buti — Moda Femenina del Caribe",
    description:
      "Ropa femenina hecha a mano en Mingueo, Dibulla, La Guajira.",
    images: ["/images/reales/real-02.avif"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-CO"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-full flex flex-col bg-[#FAF8F5] font-sans text-[#151412] antialiased">
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', ${JSON.stringify(GA_ID)});`}
            </Script>
          </>
        )}
        <BagProvider>
          <BrandStitchIntro />
          <Suspense fallback={null}>
            <SmoothScroll />
          </Suspense>
          {children}
          <BagDrawer />
          <CustomOrderModal />
        </BagProvider>
      </body>
    </html>
  );
}
