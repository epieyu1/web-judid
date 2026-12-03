import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tienda",
  description:
    "Todas las prendas disponibles en Judith Buti: vestidos de gala y día, conjuntos y blusas confeccionadas en series cortas y a medida en Mingueo, Dibulla.",
  alternates: { canonical: "/tienda" },
};

export default function TiendaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
