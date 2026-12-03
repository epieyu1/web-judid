import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bolsa de compras",
  description:
    "Revisa tus prendas seleccionadas, ajusta cantidades y confirma tu pedido con el taller de Judith Buti.",
  alternates: { canonical: "/bolsa" },
  robots: { index: false, follow: true },
};

export default function BolsaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
