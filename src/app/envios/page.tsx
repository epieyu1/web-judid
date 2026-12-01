import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "Envíos y Garantía",
  description: "Tiempos de despacho en Mingueo, La Guajira y toda Colombia.",
  alternates: { canonical: "/envios" },
};

export default function EnviosPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#111113]">
      <SiteHeader />
      <main className="flex-1 px-5 pt-28 pb-24 sm:px-10">
        <div className="mx-auto max-w-[960px]">
          <p className="eyebrow">Logística · Colombia</p>
          <h1 className="display-l mt-2">Envíos y arreglos</h1>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-3xl bg-[#F7F7F8] p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7D85]">La Guajira y Costa</p>
              <p className="mt-2 font-display text-[20px] font-bold">24 horas</p>
              <p className="mt-2 text-[14px] text-[#4A4C52]">Entrega directa en Mingueo sin costo y envío rápido a Dibulla, Riohacha y Santa Marta.</p>
            </div>
            <div className="rounded-3xl bg-[#F7F7F8] p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7D85]">Resto de Colombia</p>
              <p className="mt-2 font-display text-[20px] font-bold">48 a 72 horas</p>
              <p className="mt-2 text-[14px] text-[#4A4C52]">Despacho por Inter Rapidísimo o Servientrega. Envío nacional gratis desde $300.000 COP.</p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
