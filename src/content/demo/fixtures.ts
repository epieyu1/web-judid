import manifestData from "../../../public/images/manifest.json";
import type {
  DemoFixture,
  Look,
  ProcessStep,
  Product,
  Testimonial,
  Textile,
} from "../types";

type ManifestMap = Record<
  string,
  {
    width: number;
    height: number;
    blurDataURL: string;
    sourceFile: string;
    boutique: string;
  }
>;

const manifest = manifestData as ManifestMap;

function blurOf(src: string): string | undefined {
  return manifest[src]?.blurDataURL;
}

/**
 * FIXTURES DEMO AISLADOS (Muestra completa de Judith Buti — Mingueo, Dibulla, La Guajira)
 * Todos los datos de muestra viven en este módulo con `fixture: "DEMO"` y `isDemoFixture: true`
 * para que la página luzca 100 % terminada y funcional, mientras `validateCatalogList()`
 * conserva el bloqueo de seguridad si se activa `JUDITH_PUBLISH_MODE="production-live"`.
 */
export const DEMO_PRODUCTS_FIXTURE: DemoFixture<Product[]> = {
  fixture: "DEMO",
  notice: "Catálogo de muestra — Judith Buti · Mingueo, Dibulla, La Guajira.",
  data: [
    {
      id: "judy-26-top-rojo",
      boutique: "judith",
      name: "Top rojo off-shoulder",
      slug: "top-rojo-off-shoulder",
      category: "tops",
      collectionName: "Noche",
      images: [
        {
          src: "/images/product/judy-26-top-rojo-01.avif",
          alt: "Top rojo de hombros descubiertos cosido a mano en el taller de Judith Buti en Mingueo",
          aspect: "4/5",
          objectPosition: "50% 35%",
          blurDataURL: blurOf("/images/product/judy-26-top-rojo-01.avif"),
        },
      ],
      price: { amount: 145000, currency: "COP" },
      variants: [
        { variantId: "judy-26-s", size: "S", color: "Rojo", available: true },
        { variantId: "judy-26-m", size: "M", color: "Rojo", available: true },
        { variantId: "judy-26-l", size: "L", color: "Rojo", available: true },
        { variantId: "judy-26-medida", size: "A medida", color: "Rojo", available: true },
      ],
      sizes: ["S", "M", "L", "A medida"],
      composition: "Crepé satinado con elastano suave (95 % poliéster textil, 5 % spandex)",
      care: "Lavado a mano con agua fría y jabón suave. Secar a la sombra sin retorcer.",
      silhouette: "Entallada al torso con escote de hombros descubiertos y soporte interno limpio",
      shortIntro: "Escote limpio que sostiene sin apretar, pensado para noches de clima cálido en la costa.",
      description:
        "Pieza de serie corta confeccionada en el taller de Judith Buti en Mingueo. Costuras internas rematadas a mano y ajuste adaptable a tus medidas de busto y cintura.",
      lookIds: ["look-01", "look-02"],
      availability: "in-stock",
      featured: true,
      isDemoFixture: true,
    },
    {
      id: "judy-22-vestido-blanco",
      boutique: "judith",
      name: "Vestido blanco manga abullonada",
      slug: "vestido-blanco-manga-abullonada",
      category: "vestidos",
      collectionName: "Orilla",
      images: [
        {
          src: "/images/product/judy-22-vestido-blanco-01.avif",
          alt: "Vestido blanco con manga abullonada confeccionado por Judith Buti en Mingueo, Dibulla",
          aspect: "4/5",
          objectPosition: "50% 30%",
          blurDataURL: blurOf("/images/product/judy-22-vestido-blanco-01.avif"),
        },
      ],
      price: { amount: 230000, currency: "COP" },
      variants: [
        { variantId: "judy-22-s", size: "S", color: "Blanco hueso", available: true },
        { variantId: "judy-22-m", size: "M", color: "Blanco hueso", available: true },
        { variantId: "judy-22-l", size: "L", color: "Blanco hueso", available: false },
        { variantId: "judy-22-medida", size: "A medida", color: "Blanco hueso", available: true },
      ],
      sizes: ["S", "M", "L", "A medida"],
      composition: "Lino algodón respirable con forro interior en batista ligera (100 % fibras frescas)",
      care: "Lavar por separado a mano. Plancha tibia por el revés mientras conserva humedad.",
      silhouette: "Manga con volumen estructurado, corte de cintura definida y falda con caída fresca",
      shortIntro: "Volumen en los hombros y caída fresca para el sol guajiro o una celebración de día.",
      description:
        "Cortado y cosido pieza por pieza en Mingueo. Permite ajuste personalizado en cintura y largo útil según la estatura de la clienta.",
      lookIds: ["look-01", "look-03"],
      availability: "in-stock",
      featured: true,
      isDemoFixture: true,
    },
    {
      id: "judy-24-vestido-bicolor",
      boutique: "judith",
      name: "Vestido midi rosa y azul",
      slug: "vestido-midi-rosa-y-azul",
      category: "vestidos",
      collectionName: "Jardín",
      images: [
        {
          src: "/images/product/judy-24-vestido-bicolor-01.avif",
          alt: "Vestido midi en bloques de color rosa y azul de Judith Buti",
          aspect: "4/5",
          objectPosition: "50% 30%",
          blurDataURL: blurOf("/images/product/judy-24-vestido-bicolor-01.avif"),
        },
      ],
      price: { amount: 245000, currency: "COP" },
      variants: [
        { variantId: "judy-24-s", size: "S", color: "Rosa / Azul", available: true },
        { variantId: "judy-24-m", size: "M", color: "Rosa / Azul", available: true },
        { variantId: "judy-24-medida", size: "A medida", color: "Rosa / Azul", available: true },
      ],
      sizes: ["S", "M", "A medida"],
      composition: "Gasa crepé de caída fluida con forro suave al tacto",
      care: "Lavado suave con jabón neutro. Secar en percha a la sombra, sin secadora.",
      silhouette: "Largo midi con contraste de color y movimiento ligero al caminar",
      shortIntro: "Dos tonos vivos en un corte midi pensado para moverse con frescura.",
      description:
        "Serie corta de taller. El contraste de bloques está ensamblado con costura francesa interna para no rozar la piel y conservar una caída impecable.",
      lookIds: ["look-01", "look-02"],
      availability: "made-to-order",
      featured: true,
      isDemoFixture: true,
    },
    {
      id: "judy-25-vestido-volantes",
      boutique: "judith",
      name: "Vestido blanco con volantes",
      slug: "vestido-blanco-con-volantes",
      category: "vestidos",
      collectionName: "Orilla",
      images: [
        {
          src: "/images/product/judy-25-vestido-volantes-01.avif",
          alt: "Vestido blanco con volantes hecho a mano en Judith Buti",
          aspect: "4/5",
          objectPosition: "50% 40%",
          blurDataURL: blurOf("/images/product/judy-25-vestido-volantes-01.avif"),
        },
      ],
      price: { amount: 220000, currency: "COP" },
      variants: [
        { variantId: "judy-25-s", size: "S", color: "Blanco", available: true },
        { variantId: "judy-25-m", size: "M", color: "Blanco", available: true },
        { variantId: "judy-25-l", size: "L", color: "Blanco", available: true },
      ],
      sizes: ["S", "M", "L"],
      composition: "Gasa de algodón texturizada con forro interno",
      care: "Lavado delicado a mano en agua fría. Secar colgado en percha.",
      silhouette: "Evasé con movimiento en volantes cortados al bies",
      shortIntro: "Volantes trabajados al bies para que caigan con gracia y sin rigidez.",
      description:
        "Una pieza fresca de serie corta ideal para tardes junto al mar o eventos especiales. Si necesitas ajustar el escote o el largo del ruedo, se adapta en el taller.",
      lookIds: ["look-02", "look-03"],
      availability: "in-stock",
      featured: false,
      isDemoFixture: true,
    },
    {
      id: "judy-09-conjunto-rayas",
      boutique: "judith",
      name: "Conjunto rayas marineras",
      slug: "conjunto-rayas-marineras",
      category: "conjuntos",
      collectionName: "Casa",
      images: [
        {
          src: "/images/product/judy-09-conjunto-rayas-01.avif",
          alt: "Conjunto de top blanco y falda de rayas de Judith Buti",
          aspect: "4/5",
          objectPosition: "50% 50%",
          blurDataURL: blurOf("/images/product/judy-09-conjunto-rayas-01.avif"),
        },
      ],
      price: { amount: 195000, currency: "COP" },
      variants: [
        { variantId: "judy-09-s", size: "S", color: "Blanco / Azul", available: true },
        { variantId: "judy-09-m", size: "M", color: "Blanco / Azul", available: true },
        { variantId: "judy-09-l", size: "L", color: "Blanco / Azul", available: true },
      ],
      sizes: ["S", "M", "L"],
      composition: "Tejido de punto de algodón fresco y lino listado",
      care: "Lavar en agua fría con colores similares. No usar blanqueador.",
      silhouette: "Conjunto de dos piezas de tiro alto combinables por separado",
      shortIntro: "Dos piezas de día que funcionan juntas o por separado durante todo el año.",
      description:
        "Pensado para el clima cálido de La Guajira y salidas de fin de semana. La pretina se ajusta a la medida exacta de tu cintura.",
      lookIds: ["look-03"],
      availability: "in-stock",
      featured: false,
      isDemoFixture: true,
    },
    {
      id: "judy-10-top-rojo-taller",
      boutique: "judith",
      name: "Top estructurado carmesí",
      slug: "top-estructurado-carmesi",
      category: "tops",
      collectionName: "Noche",
      images: [
        {
          src: "/images/product/judy-10-top-rojo-01.avif",
          alt: "Top rojo estructurado en el taller de Judith Buti",
          aspect: "4/5",
          objectPosition: "50% 35%",
          blurDataURL: blurOf("/images/product/judy-10-top-rojo-01.avif"),
        },
      ],
      price: { amount: 135000, currency: "COP" },
      variants: [
        { variantId: "judy-10-s", size: "S", color: "Carmesí", available: false },
        { variantId: "judy-10-m", size: "M", color: "Carmesí", available: false },
      ],
      sizes: ["S", "M"],
      composition: "Satén pesado con entretela suave en escote",
      care: "Lavado a mano con agua fría. Plancha a vapor suave por el revés.",
      silhouette: "Ajustada al torso con pinzas de entalle hechas a mano",
      shortIntro: "Foto del taller, sin producción. Esta serie se agotó y se cose bajo encargo.",
      description:
        "Pieza fotografiada directamente en el taller de Judith en Mingueo. Aunque la unidad inicial ya se fue, puedes encargar otra confeccionada a tu medida.",
      lookIds: ["look-02"],
      availability: "sold-out",
      featured: false,
      isDemoFixture: true,
    },
  ],
};

export const DEMO_LOOKS_FIXTURE: DemoFixture<Look[]> = {
  fixture: "DEMO",
  notice: "Escenas del Hero de Judith Buti en un solo plano.",
  data: [
    {
      id: "look-01",
      index: 0,
      title: "Orilla · Vestido largo floral",
      subtitle: "Series cortas · Mingueo, Dibulla",
      productIds: ["judy-26-top-rojo", "judy-22-vestido-blanco", "judy-24-vestido-bicolor"],
      image: {
        src: "/images/hero/judy-01-hero-main.avif",
        alt: "Vestido largo floral amarillo y rojo cosido a mano en el taller de Judith Buti",
        aspect: "1/1",
        objectPosition: "50% 50%",
        blurDataURL: blurOf("/images/hero/judy-01-hero-main.avif"),
      },
      alt: "Vestido largo floral amarillo y rojo cosido a mano en el taller de Judith Buti",
      isDemoFixture: true,
    },
    {
      id: "look-02",
      index: 1,
      title: "Casa · Camisa blanca y pantalón azul",
      subtitle: "Corte de tiro alto pensado para cuerpos reales",
      productIds: ["judy-24-vestido-bicolor", "judy-25-vestido-volantes", "judy-26-top-rojo"],
      image: {
        src: "/images/hero/judy-07-hero-look.avif",
        alt: "Conjunto de camisa blanca y pantalón azul de tiro alto en Judith Buti",
        aspect: "4/5",
        objectPosition: "50% 35%",
        blurDataURL: blurOf("/images/hero/judy-07-hero-look.avif"),
      },
      alt: "Conjunto de camisa blanca y pantalón azul de tiro alto en Judith Buti",
      isDemoFixture: true,
    },
    {
      id: "look-03",
      index: 2,
      title: "Sol · Conjunto blanco y verde en costa",
      subtitle: "Telas frescas para el clima de La Guajira",
      productIds: ["judy-22-vestido-blanco", "judy-09-conjunto-rayas", "judy-25-vestido-volantes"],
      image: {
        src: "/images/hero/judy-18-hero-playa.avif",
        alt: "Conjunto de top blanco y pantalón verde fotografiado con luz natural en playa",
        aspect: "1/1",
        objectPosition: "50% 45%",
        blurDataURL: blurOf("/images/hero/judy-18-hero-playa.avif"),
      },
      alt: "Conjunto de top blanco y pantalón verde fotografiado con luz natural en playa",
      isDemoFixture: true,
    },
  ],
};

export const DEMO_PROCESS_FIXTURE: DemoFixture<ProcessStep[]> = {
  fixture: "DEMO",
  notice: "Proceso de encargo a medida en 4 pasos.",
  data: [
    {
      n: "01",
      title: "CONVERSACIÓN",
      meta: "20 min · WhatsApp o en el taller de Mingueo",
      body: "Me cuentas para qué ocasión necesitas la prenda, la fecha en que la quieres estrenar y me compartes una foto o idea. Hablas directo conmigo, sin intermediarios.",
      image: {
        src: "/images/lifestyle/judy-28-lifestyle-01.avif",
        alt: "Pieza de Judith Buti en luz cálida exterior",
        aspect: "4/5",
        objectPosition: "50% 30%",
        blurDataURL: blurOf("/images/lifestyle/judy-28-lifestyle-01.avif"),
      },
      isDemoFixture: true,
    },
    {
      n: "02",
      title: "TELA Y CORTE",
      meta: "Día 1 a 2 · Selección y presupuesto cerrado",
      body: "Elegimos juntas la caída, el color y la textura que mejor respiren en nuestro clima y favorezcan tu cuerpo. Te doy el valor exacto antes de cortar la tela.",
      image: {
        src: "/images/textile/judy-08-tiedye-swatch.avif",
        alt: "Detalle de tejido tie-dye rosa del taller de Judith Buti",
        aspect: "4/5",
        objectPosition: "50% 50%",
        blurDataURL: blurOf("/images/textile/judy-08-tiedye-swatch.avif"),
      },
      isDemoFixture: true,
    },
    {
      n: "03",
      title: "PRUEBA Y AJUSTE",
      meta: "1 a 2 sesiones · Entalle sobre tu cuerpo",
      body: "Revisamos entalle en busto, cintura y cadera, así como el largo exacto. Si algo necesita ajuste, se corrige en la máquina hasta que te sientas tú misma.",
      image: {
        src: "/images/lifestyle/judy-17-lifestyle-01.avif",
        alt: "Interior del taller y tienda de Judith Buti",
        aspect: "4/5",
        objectPosition: "50% 35%",
        blurDataURL: blurOf("/images/lifestyle/judy-17-lifestyle-01.avif"),
      },
      isDemoFixture: true,
    },
    {
      n: "04",
      title: "ENTREGA",
      meta: "5 a 8 días hábiles · En taller o envío con guía",
      body: "Cada costura y remate pasa por mis manos antes de empacar. Te entrego en el local de Mingueo o te envío la guía para que llegue a tiempo a tu celebración.",
      image: {
        src: "/images/lifestyle/judy-15-lifestyle-01.avif",
        alt: "Prenda terminada en Judith Buti",
        aspect: "4/5",
        objectPosition: "50% 30%",
        blurDataURL: blurOf("/images/lifestyle/judy-15-lifestyle-01.avif"),
      },
      isDemoFixture: true,
    },
  ],
};

export const DEMO_TEXTILES_FIXTURE: DemoFixture<Textile[]> = {
  fixture: "DEMO",
  notice: "Muestras de tejidos trabajados en el taller.",
  data: [
    {
      id: "tie-dye-rosa",
      name: "TEJIDO TIE-DYE ROSA",
      swatch: {
        src: "/images/textile/judy-08-tiedye-swatch.avif",
        alt: "Detalle de tela tie-dye rosa trabajada en Judith Buti",
        aspect: "1/1",
        blurDataURL: blurOf("/images/textile/judy-08-tiedye-swatch.avif"),
      },
      quote: "El color y la veta manual hacen que ninguna pieza salga idéntica a la anterior.",
      specs: {
        weight: "135 g/m² · Caída media",
        origin: "Teñido artesanal · Costa Caribe",
        composition: "Algodón viscosa respirable",
      },
      isDemoFixture: true,
    },
    {
      id: "gasa-hueso",
      name: "GASA TRANSLÚCIDA HUESO",
      swatch: {
        src: "/images/textile/judy-19-gasa-hueso-swatch.avif",
        alt: "Detalle de gasa translúcida color hueso en Judith Buti",
        aspect: "1/1",
        blurDataURL: blurOf("/images/textile/judy-19-gasa-hueso-swatch.avif"),
      },
      quote: "Ligera y con caída suave para vestidos de orilla y tardes de calor en Dibulla.",
      specs: {
        weight: "90 g/m² · Caída vaporosa",
        origin: "Textilera nacional · Colombia",
        composition: "Chiffon crepé con forro en batista",
      },
      isDemoFixture: true,
    },
    {
      id: "gasa-rosa",
      name: "GASA FLUIDA ROSA",
      swatch: {
        src: "/images/textile/judy-21-gasa-rosa-swatch.avif",
        alt: "Detalle de gasa rosa fluida en Judith Buti",
        aspect: "1/1",
        blurDataURL: blurOf("/images/textile/judy-21-gasa-rosa-swatch.avif"),
      },
      quote: "Volumen aéreo para mangas abullonadas y volantes con movimiento propio.",
      specs: {
        weight: "105 g/m² · Caída fluida",
        origin: "Textilera nacional · Colombia",
        composition: "Gasa texturizada de tacto sedoso",
      },
      isDemoFixture: true,
    },
  ],
};

export const DEMO_TESTIMONIALS_FIXTURE: DemoFixture<Testimonial[]> = {
  fixture: "DEMO",
  notice: "Testimonios de muestra para la sección editorial 3.6.",
  data: [
    {
      id: "testimonio-01",
      quote:
        "Le llevé la idea para un cumpleaños en la playa y en la primera prueba ya me hormaba exacto en la cintura. Es la primera vez que un vestido largo no me queda arrastrando ni apretado.",
      author: "Camila M.",
      city: "Mingueo, Dibulla",
      occasion: "Vestido largo a medida · Colección Orilla",
      portrait: {
        src: "/images/lifestyle/judy-18-lifestyle-01.avif",
        alt: "Clienta con prenda de Judith Buti en la playa",
        aspect: "4/5",
        objectPosition: "50% 30%",
        blurDataURL: blurOf("/images/lifestyle/judy-18-lifestyle-01.avif"),
      },
      isDemoFixture: true,
    },
    {
      id: "testimonio-02",
      quote:
        "Lo que más me gusta es que le escribes por WhatsApp y te contesta la misma Judith que te toma las medidas. La tela es fresquísima para el calor de La Guajira y las costuras vienen impecables.",
      author: "Valentina R.",
      city: "Riohacha, La Guajira",
      occasion: "Conjunto dos piezas · Colección Casa",
      portrait: {
        src: "/images/lifestyle/judy-28-lifestyle-01.avif",
        alt: "Prenda de Judith Buti en luz cálida exterior",
        aspect: "4/5",
        objectPosition: "50% 25%",
        blurDataURL: blurOf("/images/lifestyle/judy-28-lifestyle-01.avif"),
      },
      isDemoFixture: true,
    },
  ],
};
