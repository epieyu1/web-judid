import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RAIL_GARMENTS, SHOWCASE_PRODUCTS } from "@/content/rail-data";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";

const ALL_PRODUCTS = [...RAIL_GARMENTS, ...SHOWCASE_PRODUCTS];

export function generateStaticParams() {
  return ALL_PRODUCTS.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const garment = ALL_PRODUCTS.find((g) => g.slug === slug);
  if (!garment) return { title: "Prenda no encontrada" };
  return {
    title: garment.title,
    description: garment.blurb,
    alternates: { canonical: `/coleccion/${garment.slug}` },
    openGraph: {
      title: `${garment.title} — Judith Buti`,
      description: garment.blurb,
      images: [
        garment.images.front.includes("/rail/")
          ? garment.images.front
          : garment.images.wear,
      ],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const garment = ALL_PRODUCTS.find((g) => g.slug === slug);
  if (!garment) notFound();
  return <ProductDetailClient garment={garment} />;
}
