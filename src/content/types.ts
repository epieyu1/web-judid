// src/content/types.ts
// Aislado estrictamente para Judith Buti. Prohibido crear uniones con otras marcas.
export type BoutiqueId = "judith";

export type Availability = "in-stock" | "made-to-order" | "sold-out" | "PENDIENTE";

export type CategorySlug = "vestidos" | "conjuntos" | "tops" | "bottoms" | "a-medida";

export interface Boutique {
  id: BoutiqueId;
  name: string;
  legalFounder: string;
  handle: string;
  instagramUrl: string;
  city?: string;
  whatsappNumber?: string;
  schedule?: string;
  email?: string;
}

export interface Variant {
  variantId: string;
  size?: string;
  color?: string;
  available: boolean;
}

export interface Price {
  amount: number;
  currency: "COP" | "USD";
  compareAt?: number;
}

export interface ImageRef {
  src: string;
  alt: string;
  aspect: "4/5" | "3/4" | "1/1" | "4/3";
  objectPosition?: string;
  blurDataURL?: string;
}

export interface Product {
  id: string;
  boutique: BoutiqueId;
  name: string;
  slug: string;
  category: CategorySlug;
  collectionName?: string;
  images: ImageRef[];
  price?: Price;
  variants?: Variant[];
  sizes?: string[];
  composition?: string;
  care?: string;
  silhouette?: string;
  shortIntro?: string;
  description?: string;
  lookIds?: string[];
  availability: Availability;
  featured?: boolean;
  shopifyVariantId?: string;
  isDemoFixture?: boolean;
}

export interface Look {
  id: string;
  index: number;
  title: string;
  subtitle?: string;
  productIds: string[];
  image: ImageRef;
  alt: string;
  isDemoFixture?: boolean;
}

export interface ProcessStep {
  n: string;
  title: string;
  meta: string;
  body: string;
  image?: ImageRef;
  isDemoFixture?: boolean;
}

export interface Textile {
  id: string;
  name: string;
  swatch: ImageRef;
  quote: string;
  specs: {
    weight?: string;
    origin?: string;
    composition?: string;
  };
  isDemoFixture?: boolean;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  city: string;
  occasion?: string;
  portrait?: ImageRef;
  isDemoFixture?: boolean;
}

export type PublishableProduct = Product & { price: Price; variants: Variant[] };

export type DemoFixture<T> = {
  readonly fixture: "DEMO";
  readonly notice: string;
  readonly data: T;
};

export function isPublishable(p: Product): p is PublishableProduct {
  return Boolean(
    !p.isDemoFixture &&
      p.price &&
      p.price.amount > 0 &&
      p.variants &&
      p.variants.length > 0 &&
      p.images.length > 0 &&
      p.availability !== "PENDIENTE"
  );
}
