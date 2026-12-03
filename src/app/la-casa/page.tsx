import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { judithBoutique } from "@/content/site";

export const metadata: Metadata = {
  title: "La Casa",
  description: "Historia del taller de Judith Buti en Mingueo, Dibulla, La Guajira.",
  alternates: { canonical: "/la-casa" },
};

export default function LaCasaPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151412]">
      <SiteHeader />
      <main className="flex-1 px-5 pt-28 pb-24 sm:px-10">
        <div className="mx-auto max-w-[960px]">
          <p className="eyebrow">
            <span className="inline-block size-1.5 rounded-full bg-[#B83227]" aria-hidden="true" />
            El Taller · Mingueo, Dibulla
          </p>
          <h1 className="display-l mt-2">
            Judith Peña Zabaleta
          </h1>
          <p className="mt-6 text-[16px] leading-relaxed text-[#4D4A46]">
            Desde {judithBoutique.city}, en La Guajira, confeccionamos prendas femeninas en series cortas pensadas para el calor, el movimiento y el cuerpo real de quien las viste.
          </p>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-3xl bg-[#FFFFFF] p-7 shadow-xs">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C7770]">01 · Series cortas</p>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#4D4A46]">
                Cada diseño se corta en pocas unidades para evitar repeticiones masivas y cuidar el terminado de cada costura.
              </p>
            </div>
            <div className="rounded-3xl bg-[#FFFFFF] p-7 shadow-xs">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C7770]">02 · Ajuste incluido</p>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#4D4A46]">
                Todas las piezas del perchero incluyen entalle de cintura, busto o ruedo sin costo adicional antes del envío.
              </p>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/#perchero" className="btn-primary">Explorar perchero</Link>
            <Link href="/a-medida" className="btn-secondary">Encargar a medida</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
