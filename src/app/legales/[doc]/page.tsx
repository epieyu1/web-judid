import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { judithBoutique } from "@/content/site";

const PRIVACY_DOC = {
  title: "Política de privacidad y datos (Ley 1581 de 2012)",
  body: [
    `${judithBoutique.name} utiliza tus datos únicamente para gestionar pedidos, medidas y entregas en taller.`,
    `Puedes solicitar corrección o eliminación escribiendo a ${judithBoutique.email}.`,
  ],
};

const DOCS: Record<string, { title: string; body: string[] }> = {
  datos: PRIVACY_DOC,
  privacidad: PRIVACY_DOC,
  terminos: {
    title: "Términos de compra",
    body: [
      "Las piezas de serie corta y los encargos a medida se confirman directamente por WhatsApp antes del despacho.",
      "Los precios publicados se expresan en pesos colombianos (COP).",
    ],
  },
  cambios: {
    title: "Cambios y arreglos (Ley 1480 de 2011)",
    body: [
      "Las prendas de serie corta cuentan con ajuste gratuito de ruedo o entalle y cambio por talla sujeto a disponibilidad.",
      "Las piezas confeccionadas sobre medidas personalizadas tienen garantía de ajuste en taller.",
    ],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const { doc } = await params;
  const item = DOCS[doc];
  return { title: item?.title ?? "Políticas", alternates: { canonical: `/legales/${doc}` } };
}

export default async function LegalDocPage({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  const item = DOCS[doc];
  if (!item) notFound();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151412]">
      <SiteHeader />
      <main className="flex-1 px-5 pt-28 pb-24 sm:px-10">
        <div className="mx-auto max-w-[780px]">
          <Link href="/" className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C7770] hover:text-[#151412]">
            ← Inicio
          </Link>
          <h1 className="display-m mt-4">{item.title}</h1>
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[#4D4A46]">
            {item.body.map((p) => <p key={p}>{p}</p>)}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
