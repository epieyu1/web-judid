import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colección",
  description:
    "Explora las seis piezas activas de Judith Buti: vestidos, conjuntos y blusas confeccionadas en Mingueo, Dibulla.",
  alternates: { canonical: "/coleccion" },
};

export default function ColeccionLayout({ children }: { children: React.ReactNode }) {
  return children;
}
