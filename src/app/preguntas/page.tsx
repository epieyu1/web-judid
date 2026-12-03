import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SIZE_GUIDE_CM } from "@/content/site";

export const metadata: Metadata = {
  title: "Preguntas y Tallas",
  description: "Guía de tallas en centímetros y respuestas sobre pedidos, ajustes y envíos en Judith Buti.",
  alternates: { canonical: "/preguntas" },
};

const FAQS = [
  { q: "¿Puedo pedir ajustes de largo o cintura?", a: "Sí. Toda prenda del perchero incluye ajuste sin costo adicional antes del despacho." },
  { q: "¿Cuánto tarda una prenda a medida?", a: "Entre 5 y 8 días hábiles según la complejidad del diseño y la tela." },
  { q: "¿Cómo confirmo mi pedido?", a: "Armas tu bolsa en la tienda y al pulsar Finalizar se envía el resumen directo a nuestro WhatsApp." },
];

export default function PreguntasPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151412]">
      <SiteHeader />
      <main className="flex-1 px-5 pt-28 pb-24 sm:px-10">
        <div className="mx-auto max-w-[960px]">
          <p className="eyebrow">
            <span className="inline-block size-1.5 rounded-full bg-[#B83227]" aria-hidden="true" />
            Guía y Soporte
          </p>
          <h1 className="display-l mt-2">
            Preguntas y Tallas
          </h1>

          <section id="tallas" className="mt-12 rounded-3xl bg-[#FFFFFF] p-6 shadow-xs sm:p-8">
            <h2 className="font-display text-[26px] leading-tight tracking-[-0.02em]">Tabla de medidas (cm)</h2>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7C7770]">
                  <tr>
                    <th className="py-3 pr-4">Talla</th>
                    <th className="py-3 pr-4">Busto</th>
                    <th className="py-3 pr-4">Cintura</th>
                    <th className="py-3 pr-4">Cadera</th>
                    <th className="py-3">Largo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#151412]/8">
                  {SIZE_GUIDE_CM.map((row) => (
                    <tr key={row.size}>
                      <td className="py-3 pr-4 font-mono font-semibold">{row.size}</td>
                      <td className="py-3 pr-4 font-mono tabular-nums">{row.bust}</td>
                      <td className="py-3 pr-4 font-mono tabular-nums">{row.waist}</td>
                      <td className="py-3 pr-4 font-mono tabular-nums">{row.hip}</td>
                      <td className="py-3 text-[#4D4A46]">{row.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="mt-10 space-y-4">
            {FAQS.map((f) => (
              <div key={f.q} className="rounded-3xl bg-[#F2EDE6] p-6">
                <h3 className="font-display text-[22px] leading-snug tracking-[-0.015em]">{f.q}</h3>
                <p className="mt-2 text-[14px] text-[#4D4A46]">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
