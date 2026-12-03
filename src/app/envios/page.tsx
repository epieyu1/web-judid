import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "Entregas y Entalle",
  description:
    "Retiro en taller en Mingueo, Dibulla, entalle incluido y coordinación de entrega en Judith Buti.",
  alternates: { canonical: "/envios" },
};

export default function EnviosPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151412]">
      <SiteHeader />
      <main className="flex-1 px-5 pt-28 pb-24 sm:px-10">
        <div className="mx-auto max-w-[960px]">
          <p className="eyebrow">
            <span
              className="inline-block size-1.5 rounded-full bg-[#B83227]"
              aria-hidden="true"
            />
            Taller · Mingueo, Dibulla
          </p>
          <h1 className="display-l mt-2">
            Entregas <em className="italic">y entalle</em>
          </h1>
          <p className="mt-4 max-w-[56ch] text-[14.5px] leading-relaxed text-[#4D4A46]">
            Cada pedido se confirma directamente con nuestro taller para revisar
            disponibilidad, medidas exactas y modalidad de entrega.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-3xl bg-[#FFFFFF] p-7 shadow-xs">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C7770]">
                Retiro en taller
              </p>
              <p className="mt-2 font-display text-[26px] leading-tight">
                Mingueo, Dibulla
              </p>
              <p className="mt-2 text-[14px] text-[#4D4A46]">
                Puedes probarte y retirar tu prenda directamente en nuestro
                taller, con ajuste final incluido antes de llevarla.
              </p>
            </div>
            <div className="rounded-3xl bg-[#FFFFFF] p-7 shadow-xs">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C7770]">
                Coordinación de entrega
              </p>
              <p className="mt-2 font-display text-[26px] leading-tight">
                Atención directa
              </p>
              <p className="mt-2 text-[14px] text-[#4D4A46]">
                Al confirmar tu bolsa por WhatsApp acordamos contigo tiempos,
                entalle y entrega según tu ciudad.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/tienda" className="btn-primary">
              Ver tienda
            </Link>
            <Link href="/bolsa" className="btn-secondary">
              Ir a mi bolsa
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
