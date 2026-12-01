import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Confección a Medida",
  description: "Encarga tu prenda a medida con Judith Peña Zabaleta en Mingueo, Dibulla. Entrega en 5 a 8 días hábiles.",
  alternates: { canonical: "/a-medida" },
};
export default function AMedidaLayout({ children }: { children: React.ReactNode }) { return children; }
