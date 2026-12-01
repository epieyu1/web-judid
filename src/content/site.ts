import type { Boutique } from "./types";

export const judithBoutique: Boutique = {
  id: "judith",
  name: "Judith Buti",
  legalFounder: "Judith Peña Zabaleta",
  handle: "@judith_boutique1",
  instagramUrl: "https://www.instagram.com/judith_boutique1/",
  city: "Mingueo, Dibulla",
  whatsappNumber: "573000000000",
  schedule: "Lunes a sábado · 9:00 a. m. a 6:30 p. m.",
  email: "taller@judithbuti.co",
};

export const MAIN_NAV = [
  { href: "/coleccion", label: "Colección" },
  { href: "/a-medida", label: "A medida" },
  { href: "/la-casa", label: "La Casa" },
  { href: "/preguntas", label: "Preguntas" },
] as const;

export const CATEGORIES = [
  { slug: "todo", label: "Todo" },
  { slug: "vestidos", label: "Vestidos" },
  { slug: "conjuntos", label: "Conjuntos" },
  { slug: "tops", label: "Tops" },
  { slug: "bottoms", label: "Pantalones y faldas" },
  { slug: "a-medida", label: "A medida" },
] as const;

export const SIZE_GUIDE_CM = [
  { size: "S", bust: "84 – 88", waist: "66 – 70", hip: "92 – 96", length: "Según prenda / estatura" },
  { size: "M", bust: "89 – 94", waist: "71 – 76", hip: "97 – 102", length: "Según prenda / estatura" },
  { size: "L", bust: "95 – 101", waist: "77 – 83", hip: "103 – 109", length: "Según prenda / estatura" },
  { size: "XL", bust: "102 – 108", waist: "84 – 91", hip: "110 – 116", length: "Según prenda / estatura" },
] as const;
