import { StorefrontClientShell } from "@/components/store/StorefrontClientShell";
import { judithBoutique } from "@/content/site";
import { RAIL_GARMENTS, SHOWCASE_PRODUCTS } from "@/content/rail-data";

export default function HomePage() {
  const allProducts = [...SHOWCASE_PRODUCTS, ...RAIL_GARMENTS];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ClothingStore",
        name: judithBoutique.name,
        founder: { "@type": "Person", name: judithBoutique.legalFounder },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Mingueo, Dibulla",
          addressRegion: "La Guajira",
          addressCountry: "CO",
        },
        sameAs: [judithBoutique.instagramUrl],
        description:
          "Boutique femenina de ropa confeccionada a mano en series cortas y bajo encargo a medida en Mingueo, Dibulla, La Guajira.",
      },
      {
        "@type": "ItemList",
        itemListElement: allProducts.map((g, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Product",
            name: g.title,
            description: g.blurb,
            offers: {
              "@type": "Offer",
              price: g.priceAmount,
              priceCurrency: "COP",
              availability: "https://schema.org/InStock",
            },
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <StorefrontClientShell />
    </>
  );
}
