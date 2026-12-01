import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RAIL_GARMENTS } from "@/content/rail-data";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";

export function generateStaticParams() {
  return RAIL_GARMENTS.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const garment = RAIL_GARMENTS.find((g) => g.slug === slug);
  if (!garment) return { title: "Prenda no encontrada" };
  return {
    title: garment.title,
    description: garment.blurb,
    alternates: { canonical: `/coleccion/${garment.slug}` },
    openGraph: {
      title: `${garment.title} — Judith Buti`,
      description: garment.blurb,
      images: [garment.images.wear],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const garment = RAIL_GARMENTS.find((g) => g.slug === slug);
  if (!garment) notFound();
  return <ProductDetailClient garment={garment} />;
}
