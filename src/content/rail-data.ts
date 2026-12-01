export interface RailVariant {
  id: string;
  size: "XS" | "S" | "M" | "L" | "XL" | "A medida";
  available: boolean;
}

export interface RailGarment {
  id: string;
  indexLabel: string;
  title: string;
  colorLabel: string;
  slug: string;
  category: "Vestidos" | "Conjuntos" | "Tops";
  collectionName: string;
  priceAmount: number;
  priceFormatted: string;
  compareAtFormatted?: string;
  composition: string;
  fit: string;
  blurb: string;
  images: {
    front: string;
    side: string;
    back: string;
    wear: string;
  };
  px: {
    front: [number, number];
    side: [number, number];
    back: [number, number];
  };
  variants: RailVariant[];
  hotspot?: {
    xPercent: number;
    yPercent: number;
    sceneNote: string;
  };
}

export const RAIL_GARMENTS: RailGarment[] = [
  {
    id: "jb-01",
    indexLabel: "01",
    title: "Blusa Perlas Carmesí",
    colorLabel: "Rojo Carmesí",
    slug: "top-rojo-off-shoulder",
    category: "Tops",
    collectionName: "Noche · Mingueo",
    priceAmount: 145000,
    priceFormatted: "$145.000",
    composition: "Crepé satinado con perlas fijadas a mano",
    fit: "Manga globo estructurada · Corte entallado",
    blurb:
      "Manga abullonada con caída arquitectónica y perlas engarzadas una a una en nuestro taller de Mingueo.",
    images: {
      front: "/images/rail/g1-front.avif",
      side: "/images/rail/g1-side.avif",
      back: "/images/rail/g1-back.avif",
      wear: "/images/rail/g1-wear.avif",
    },
    px: { front: [600, 800], side: [450, 800], back: [600, 800] },
    variants: [
      { id: "jb-01-xs", size: "XS", available: true },
      { id: "jb-01-s", size: "S", available: true },
      { id: "jb-01-m", size: "M", available: true },
      { id: "jb-01-l", size: "L", available: true },
      { id: "jb-01-xl", size: "XL", available: false },
      { id: "jb-01-medida", size: "A medida", available: true },
    ],
    hotspot: {
      xPercent: 52,
      yPercent: 46,
      sceneNote: "Perlas engarzadas a mano sobre crepé carmesí",
    },
  },
  {
    id: "jb-02",
    indexLabel: "02",
    title: "Vestido Maxi Floral",
    colorLabel: "Sol y Coral",
    slug: "vestido-largo-floral",
    category: "Vestidos",
    collectionName: "Orilla · Dibulla",
    priceAmount: 260000,
    priceFormatted: "$260.000",
    compareAtFormatted: "$295.000",
    composition: "Gasa viscosa respirable · 135 g/m²",
    fit: "Maxi de tres tiempos · Cinturón fucsia",
    blurb:
      "Cortado en tiempos amplios para moverse con la brisa de la costa guajira. Ajustamos el largo útil exacto a tu estatura.",
    images: {
      front: "/images/rail/g2-front.avif",
      side: "/images/rail/g2-side.avif",
      back: "/images/rail/g2-back.avif",
      wear: "/images/rail/g2-wear.avif",
    },
    px: { front: [600, 800], side: [450, 800], back: [600, 800] },
    variants: [
      { id: "jb-02-xs", size: "XS", available: false },
      { id: "jb-02-s", size: "S", available: true },
      { id: "jb-02-m", size: "M", available: true },
      { id: "jb-02-l", size: "L", available: true },
      { id: "jb-02-xl", size: "XL", available: true },
      { id: "jb-02-medida", size: "A medida", available: true },
    ],
    hotspot: {
      xPercent: 48,
      yPercent: 54,
      sceneNote: "Falda maxi de tres tiempos con vuelo al bies",
    },
  },
  {
    id: "jb-03",
    indexLabel: "03",
    title: "Vestido Manga Globo",
    colorLabel: "Blanco Hueso",
    slug: "vestido-blanco-manga-abullonada",
    category: "Vestidos",
    collectionName: "Orilla · Mingueo",
    priceAmount: 230000,
    priceFormatted: "$230.000",
    composition: "Lino algodón con forro en batista ligera",
    fit: "Escote cuadrado · Cintura definida",
    blurb:
      "Volumen arquitectónico en las mangas y cintura entallada a mano. Fresco para celebraciones de día en La Guajira.",
    images: {
      front: "/images/rail/g3-front.avif",
      side: "/images/rail/g3-side.avif",
      back: "/images/rail/g3-back.avif",
      wear: "/images/rail/g3-wear.avif",
    },
    px: { front: [600, 800], side: [450, 800], back: [600, 800] },
    variants: [
      { id: "jb-03-xs", size: "XS", available: true },
      { id: "jb-03-s", size: "S", available: true },
      { id: "jb-03-m", size: "M", available: true },
      { id: "jb-03-l", size: "L", available: false },
      { id: "jb-03-xl", size: "XL", available: false },
      { id: "jb-03-medida", size: "A medida", available: true },
    ],
    hotspot: {
      xPercent: 50,
      yPercent: 45,
      sceneNote: "Escote cuadrado y manga globo en lino algodón",
    },
  },
  {
    id: "jb-04",
    indexLabel: "04",
    title: "Conjunto Sastre",
    colorLabel: "Azul Cobalto",
    slug: "conjunto-camisa-azul",
    category: "Conjuntos",
    collectionName: "Casa · Mingueo",
    priceAmount: 240000,
    priceFormatted: "$240.000",
    composition: "Popelina de algodón + falda sastre cruzada",
    fit: "Tiro alto asimétrico · Cuello bordado",
    blurb:
      "Dos piezas que estilizan la figura: camisa blanca de cuello con perlas y falda azul cobalto de cruce asimétrico.",
    images: {
      front: "/images/rail/g4-front.avif",
      side: "/images/rail/g4-side.avif",
      back: "/images/rail/g4-back.avif",
      wear: "/images/rail/g4-wear.avif",
    },
    px: { front: [600, 800], side: [450, 800], back: [600, 800] },
    variants: [
      { id: "jb-04-xs", size: "XS", available: true },
      { id: "jb-04-s", size: "S", available: true },
      { id: "jb-04-m", size: "M", available: true },
      { id: "jb-04-l", size: "L", available: true },
      { id: "jb-04-xl", size: "XL", available: true },
      { id: "jb-04-medida", size: "A medida", available: true },
    ],
    hotspot: {
      xPercent: 58,
      yPercent: 58,
      sceneNote: "Falda cruzada en crepé sastre azul cobalto",
    },
  },
  {
    id: "jb-05",
    indexLabel: "05",
    title: "Vestido Midi Cobalto",
    colorLabel: "Azul Turquesa",
    slug: "vestido-midi-rosa-y-azul",
    category: "Vestidos",
    collectionName: "Jardín · Serie Corta",
    priceAmount: 245000,
    priceFormatted: "$245.000",
    composition: "Gasa crepé de caída fluida · Costura francesa",
    fit: "Escote redondo · Tres tiempos de vuelo",
    blurb:
      "Tono azul profundo que resalta bajo el sol del Caribe. Costuras internas forradas para no rozar la piel.",
    images: {
      front: "/images/rail/g5-front.avif",
      side: "/images/rail/g5-side.avif",
      back: "/images/rail/g5-back.avif",
      wear: "/images/rail/g5-wear.avif",
    },
    px: { front: [600, 800], side: [450, 800], back: [600, 800] },
    variants: [
      { id: "jb-05-xs", size: "XS", available: false },
      { id: "jb-05-s", size: "S", available: true },
      { id: "jb-05-m", size: "M", available: true },
      { id: "jb-05-l", size: "L", available: true },
      { id: "jb-05-xl", size: "XL", available: false },
      { id: "jb-05-medida", size: "A medida", available: true },
    ],
    hotspot: {
      xPercent: 50,
      yPercent: 52,
      sceneNote: "Gasa crepé de caída fluida en azul turquesa",
    },
  },
  {
    id: "jb-06",
    indexLabel: "06",
    title: "Conjunto Brisa Lima",
    colorLabel: "Verde Lima y Ónix",
    slug: "conjunto-costa-esmeralda",
    category: "Conjuntos",
    collectionName: "Orilla · Playa Dibulla",
    priceAmount: 215000,
    priceFormatted: "$215.000",
    composition: "Popelina fresca de algodón + short sastre",
    fit: "Blusa peplum con volantes + short tiro alto",
    blurb:
      "Pensado para el clima cálido de Mingueo y Dibulla: volantes amplios que dejan circular el aire y short estructurado.",
    images: {
      front: "/images/rail/g6-front.avif",
      side: "/images/rail/g6-side.avif",
      back: "/images/rail/g6-back.avif",
      wear: "/images/rail/g6-wear.avif",
    },
    px: { front: [600, 800], side: [450, 800], back: [600, 800] },
    variants: [
      { id: "jb-06-xs", size: "XS", available: true },
      { id: "jb-06-s", size: "S", available: true },
      { id: "jb-06-m", size: "M", available: true },
      { id: "jb-06-l", size: "L", available: true },
      { id: "jb-06-xl", size: "XL", available: true },
      { id: "jb-06-medida", size: "A medida", available: true },
    ],
    hotspot: {
      xPercent: 52,
      yPercent: 46,
      sceneNote: "Blusa peplum en algodón fresco verde lima",
    },
  },
  {
    id: "jb-07",
    indexLabel: "07",
    title: "Vestido Broderie Marfil",
    colorLabel: "Blanco Marfil",
    slug: "vestido-broderie-marfil",
    category: "Vestidos",
    collectionName: "Orilla · Mingueo",
    priceAmount: 225000,
    priceFormatted: "$225.000",
    composition: "Popelina broderie de algodón 100% con forro ligero",
    fit: "Escote corazón con lazo · Falda de tres tiempos",
    blurb:
      "Textura calada fresca para tardes frente al mar. Manga abullonada con ajuste en cintura y caída ligera.",
    images: {
      front: "/images/rail/g7-front.avif",
      side: "/images/rail/g7-side.avif",
      back: "/images/rail/g7-back.avif",
      wear: "/images/rail/g7-wear.avif",
    },
    px: { front: [600, 800], side: [450, 800], back: [600, 800] },
    variants: [
      { id: "jb-07-xs", size: "XS", available: true },
      { id: "jb-07-s", size: "S", available: true },
      { id: "jb-07-m", size: "M", available: true },
      { id: "jb-07-l", size: "L", available: true },
      { id: "jb-07-xl", size: "XL", available: false },
      { id: "jb-07-medida", size: "A medida", available: true },
    ],
    hotspot: {
      xPercent: 50,
      yPercent: 48,
      sceneNote: "Algodón broderie calado en tono marfil",
    },
  },
  {
    id: "jb-08",
    indexLabel: "08",
    title: "Vestido Midi Coral & Cobalto",
    colorLabel: "Coral y Cobalto",
    slug: "vestido-midi-coral-cobalto",
    category: "Vestidos",
    collectionName: "Sol · Dibulla",
    priceAmount: 250000,
    priceFormatted: "$250.000",
    composition: "Popelina fresca de algodón · Costura francesa",
    fit: "Tiras anudadas en hombros · Tres tiempos bicolor",
    blurb:
      "Contraste vibrante de coral y azul cobalto pensado para el sol del Caribe. Cintura definida y falda amplia.",
    images: {
      front: "/images/rail/g8-front.avif",
      side: "/images/rail/g8-side.avif",
      back: "/images/rail/g8-back.avif",
      wear: "/images/rail/g8-wear.avif",
    },
    px: { front: [600, 800], side: [450, 800], back: [600, 800] },
    variants: [
      { id: "jb-08-xs", size: "XS", available: true },
      { id: "jb-08-s", size: "S", available: true },
      { id: "jb-08-m", size: "M", available: true },
      { id: "jb-08-l", size: "L", available: true },
      { id: "jb-08-xl", size: "XL", available: true },
      { id: "jb-08-medida", size: "A medida", available: true },
    ],
    hotspot: {
      xPercent: 50,
      yPercent: 55,
      sceneNote: "Tiempos bicolor en popelina coral y azul cobalto",
    },
  },
  {
    id: "jb-09",
    indexLabel: "09",
    title: "Vestido Midi Buganvilla",
    colorLabel: "Fucsia Buganvilla",
    slug: "vestido-midi-buganvilla",
    category: "Vestidos",
    collectionName: "Jardín · Mingueo",
    priceAmount: 245000,
    priceFormatted: "$245.000",
    composition: "Algodón satinado ligero con estampado orgánico",
    fit: "Escote en V · Manga globo y cintura alta",
    blurb:
      "Inspirado en las trinitarias de La Guajira: caída fluida a media pierna con espalda limpia y mangas con volumen.",
    images: {
      front: "/images/rail/g9-front.avif",
      side: "/images/rail/g9-side.avif",
      back: "/images/rail/g9-back.avif",
      wear: "/images/rail/g9-wear.avif",
    },
    px: { front: [600, 800], side: [450, 800], back: [600, 800] },
    variants: [
      { id: "jb-09-xs", size: "XS", available: false },
      { id: "jb-09-s", size: "S", available: true },
      { id: "jb-09-m", size: "M", available: true },
      { id: "jb-09-l", size: "L", available: true },
      { id: "jb-09-xl", size: "XL", available: true },
      { id: "jb-09-medida", size: "A medida", available: true },
    ],
    hotspot: {
      xPercent: 50,
      yPercent: 50,
      sceneNote: "Algodón satinado fucsia buganvilla",
    },
  },
];
