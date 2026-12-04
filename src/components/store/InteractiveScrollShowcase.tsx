"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SHOWCASE_PRODUCTS, type RailGarment } from "@/content/rail-data";
import { useBag } from "./BagContext";
import { CatalogProductCard } from "./CatalogProductCard";

type CategoryFilter = "Todo" | "Gala" | "Día" | "Conjuntos";

const BENEFITS = [
  {
    title: "Pagos Seguros",
    shortTitle: "Pagos",
    subtitle: "Nequi, transferencia y tarjeta",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lg:size-5"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Entalle en Taller",
    shortTitle: "Entalle",
    subtitle: "Ajuste incluido antes de entrega",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lg:size-5"
        aria-hidden="true"
      >
        <circle cx="6" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12" />
      </svg>
    ),
  },
  {
    title: "Hecho a Medida",
    shortTitle: "A medida",
    subtitle: "Corte sobre tus medidas exactas",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lg:size-5"
        aria-hidden="true"
      >
        <path d="M3 17 17 3l4 4L7 21H3v-4Z" />
        <path d="m14 6 4 4" />
      </svg>
    ),
  },
  {
    title: "Atención Directa",
    shortTitle: "Asesoría",
    subtitle: "Asesoría personalizada por WhatsApp",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lg:size-5"
        aria-hidden="true"
      >
        <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" />
        <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3Z" />
      </svg>
    ),
  },
] as const;

const BESPOKE_MOBILE_STYLES = [
  {
    id: "gala",
    index: "01",
    chip: "Gala · Satín",
    headline: "Caída líquida al bies",
    detail: "Satín drapeado con entalle exacto en nuestro taller.",
    image: "/images/reales/real-01.avif",
    prefill: "Confección a medida inspirada en Gala Satín",
  },
  {
    id: "ceremonia",
    index: "02",
    chip: "Ceremonia",
    headline: "Corset y falda amplia",
    detail: "Popelina estructurada con forro y ajuste a tu estatura.",
    image: "/images/reales/real-09.avif",
    prefill: "Confección a medida inspirada en Ceremonia Blanco",
  },
  {
    id: "carmin",
    index: "03",
    chip: "Día & Noche",
    headline: "Silueta fluida en crepé",
    detail: "Tejido ligero pensado para celebraciones en el Caribe.",
    image: "/images/reales/real-05.avif",
    prefill: "Confección a medida inspirada en Vestido Carmín",
  },
] as const;

const CATEGORY_CARDS: Array<{
  id: string;
  label: string;
  image: string;
  filter?: CategoryFilter;
  isCustomOrder?: boolean;
}> = [
  {
    id: "gala",
    label: "Vestidos de Gala",
    image: "/images/reales/real-01.avif",
    filter: "Gala",
  },
  {
    id: "dia",
    label: "Vestidos de Día",
    image: "/images/reales/real-02.avif",
    filter: "Día",
  },
  {
    id: "conjuntos",
    label: "Conjuntos",
    image: "/images/reales/real-06.avif",
    filter: "Conjuntos",
  },
  {
    id: "medida",
    label: "A Medida",
    image: "/images/reales/real-09.avif",
    isCustomOrder: true,
  },
];

export function InteractiveScrollShowcase() {
  const { addItem, buyNow, openCustomOrder } = useBag();

  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("Todo");
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [bespokeIdx, setBespokeIdx] = useState(0);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const zoomSectionRef = useRef<HTMLElement>(null);
  const zoomWindowRef = useRef<HTMLDivElement>(null);
  const zoomSvgDesktopRef = useRef<SVGSVGElement>(null);
  const zoomSvgMobileRef = useRef<SVGSVGElement>(null);
  const zoomVeilDecorRef = useRef<HTMLDivElement>(null);
  const zoomContentRef = useRef<HTMLDivElement>(null);

  // Portal Tipográfico JUDITH (CONSERVADO): el texto JUDITH se abre revelando la foto de la chica
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    let rafId = 0;
    let targetP = 0;
    let smoothP = 0;
    let lastTs = performance.now();

    const applyPortal = (p: number) => {
      const zoomT = Math.max(0, Math.min(1, p / 0.5));
      const portalScale = 1 + Math.pow(zoomT, 2.0) * 18;
      const veilOpacity = 1 - smoothstep(0.24, 0.48, p);
      const photoT = smoothstep(0.08, 0.7, p);
      const contentT = smoothstep(0.46, 0.74, p);

      if (zoomWindowRef.current) {
        const bgScale = 1.06 - photoT * 0.06;
        const brightness = 0.78 - photoT * 0.22;
        zoomWindowRef.current.style.transform = `scale3d(${bgScale.toFixed(3)}, ${bgScale.toFixed(3)}, 1)`;
        zoomWindowRef.current.style.filter = `brightness(${brightness.toFixed(3)})`;
      }
      for (const svg of [
        zoomSvgDesktopRef.current,
        zoomSvgMobileRef.current,
      ]) {
        if (svg) {
          svg.style.opacity = veilOpacity.toFixed(3);
          svg.style.transform = `scale(${portalScale.toFixed(3)})`;
        }
      }
      if (zoomVeilDecorRef.current) {
        const decorOpacity = 1 - smoothstep(0.05, 0.24, p);
        zoomVeilDecorRef.current.style.opacity = decorOpacity.toFixed(3);
      }
      if (zoomContentRef.current) {
        const y = (1 - contentT) * 28;
        const cScale = 0.97 + contentT * 0.03;
        zoomContentRef.current.style.opacity = contentT.toFixed(3);
        zoomContentRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${cScale.toFixed(3)})`;
      }
    };

    const readTarget = () => {
      if (!zoomSectionRef.current) return;
      const rect = zoomSectionRef.current.getBoundingClientRect();
      const totalScroll = Math.max(1, rect.height - window.innerHeight);
      const scrolled = Math.max(0, Math.min(totalScroll, -rect.top));
      targetP = scrolled / totalScroll;
    };

    const tick = (now: number) => {
      rafId = 0;
      const dtSec = Math.min(0.08, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      if (reduced || Math.abs(targetP - smoothP) > 0.45) {
        smoothP = targetP;
      } else {
        const alpha = 1 - Math.exp(-10 * dtSec);
        smoothP += (targetP - smoothP) * alpha;
      }
      applyPortal(smoothP);
      if (!reduced && Math.abs(targetP - smoothP) > 0.0005) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      readTarget();
      if (!rafId) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    readTarget();
    smoothP = targetP;
    applyPortal(smoothP);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeFilter === "Todo") return SHOWCASE_PRODUCTS;
    if (activeFilter === "Conjuntos") {
      return SHOWCASE_PRODUCTS.filter((p) => p.category === "Conjuntos");
    }
    if (activeFilter === "Gala") {
      return SHOWCASE_PRODUCTS.filter(
        (p) =>
          p.id === "real-01" ||
          p.id === "real-05" ||
          p.id === "real-09" ||
          p.collectionName.toLowerCase().includes("noche")
      );
    }
    // "Día"
    return SHOWCASE_PRODUCTS.filter(
      (p) =>
        p.category === "Vestidos" &&
        p.id !== "real-01" &&
        p.id !== "real-09"
    );
  }, [activeFilter]);

  const visibleProducts =
    activeFilter === "Todo" && !showAllProducts
      ? filteredProducts.slice(0, 5)
      : filteredProducts;

  const handleOrderProduct = (g: RailGarment) => {
    const preferredSize =
      g.variants.find((v) => v.available && v.size === "A medida")?.size ??
      g.variants.find((v) => v.available)?.size ??
      "A medida";
    buyNow(g, preferredSize, 1);
  };

  const handleAddProductToBag = (g: RailGarment) => {
    const preferredSize =
      g.variants.find((v) => v.available && v.size === "A medida")?.size ??
      g.variants.find((v) => v.available)?.size ??
      "A medida";
    addItem(g, preferredSize, 1);
  };

  const activeBespoke = BESPOKE_MOBILE_STYLES[bespokeIdx];

  const handleCategoryClick = (card: (typeof CATEGORY_CARDS)[number]) => {
    if (card.isCustomOrder) {
      openCustomOrder();
      return;
    }
    if (card.filter) {
      setActiveFilter(card.filter);
      setShowAllProducts(true);
      document.getElementById("tienda")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes("@")) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <div>
      {/* 1. FRANJA DE BENEFICIOS: 1 sola línea compacta y sobria en móvil; 4 columnas completas en escritorio */}
      <section
        id="beneficios"
        aria-label="Beneficios de compra en Judith Buti"
        className="border-y border-[#151412]/8 bg-[#F4EFE7]"
      >
        <div className="mx-auto grid max-w-[1360px] grid-cols-4 divide-x divide-[#151412]/8 px-2 py-3 lg:divide-x-0 lg:gap-8 lg:px-8 lg:py-7">
          {BENEFITS.map((item) => (
            <div
              key={item.title}
              data-benefit-item
              className="flex items-center justify-center gap-1.5 px-1 lg:justify-start lg:gap-3.5 lg:px-0"
            >
              <span className="flex shrink-0 items-center justify-center text-[#151412] lg:size-10 lg:rounded-full lg:bg-[#FAF8F5] lg:shadow-xs">
                {item.icon}
              </span>
              <span className="whitespace-nowrap text-[10.5px] font-medium tracking-[0.01em] text-[#151412] lg:hidden">
                {item.shortTitle}
              </span>
              <div className="hidden min-w-0 lg:block">
                <p className="text-[13px] font-semibold text-[#151412]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#7C7770]">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. COMPRA POR CATEGORÍA (Layout 1 columna texto + 4 tarjetas limpias estilo VELORA) */}
      <section
        id="categorias"
        aria-label="Compra por categoría"
        className="scroll-mt-20 bg-[#FAF8F5] px-5 py-14 sm:px-8 md:py-20"
      >
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-3">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7C7770]">
              Compra por categoría
            </p>
            <h2 className="font-display mt-2 text-[34px] font-normal leading-[1.08] tracking-[-0.015em] text-[#151412] sm:text-[40px]">
              Encuentra tu silueta ideal
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[#4D4A46]">
              Explora nuestras colecciones confeccionadas en series cortas para
              cada ocasión del Caribe.
            </p>
            <Link
              href="/tienda"
              className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#151412] transition-colors hover:text-[#B83227]"
            >
              <span>Ver toda la tienda</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-9">
            {CATEGORY_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCategoryClick(card)}
                className="group flex flex-col overflow-hidden rounded-xl bg-[#EFEAE1] text-left transition-shadow duration-300 hover:shadow-[0_14px_30px_-14px_rgba(21,20,18,0.2)] cursor-pointer"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E7DFD3]">
                  <Image
                    src={card.image}
                    alt={card.label}
                    fill
                    sizes="(min-width: 1024px) 18vw, (min-width: 640px) 24vw, 46vw"
                    className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between px-3.5 py-3">
                  <span className="text-[13px] font-medium text-[#151412]">
                    {card.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[13px] text-[#4D4A46] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#151412]"
                  >
                    →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. COLECCIÓN DESTACADA / MÁS VENDIDOS (Cuadrícula limpia de 5 columnas enfocada en VENTA) */}
      <section
        id="tienda"
        aria-label="Colección destacada y compra directa"
        className="scroll-mt-20 bg-[#FAF8F5] px-5 pt-4 pb-16 sm:px-8 md:pb-20"
      >
        <div className="mx-auto max-w-[1360px]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#151412]/8 pb-5 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7C7770]">
                Colección destacada
              </p>
              <h2 className="font-display mt-1 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#151412] sm:text-[40px]">
                Más Vendidos
              </h2>
              <p className="mt-1 text-[13px] text-[#4D4A46]">
                Piezas reales disponibles para pedido inmediato o entalle en
                taller.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(["Todo", "Gala", "Día", "Conjuntos"] as const).map((tab) => {
                const active = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setActiveFilter(tab);
                      setShowAllProducts(tab !== "Todo");
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#151412] text-[#FAF8F5]"
                        : "bg-[#EFEAE1] text-[#4D4A46] hover:bg-[#E4DACB]"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}

              <Link
                href="/tienda"
                className="ml-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#151412] transition-colors hover:text-[#B83227]"
              >
                <span>Ver tienda</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
            {visibleProducts.map((garment) => (
              <CatalogProductCard
                key={garment.id}
                garment={garment}
                onOrder={handleOrderProduct}
                onAddToBag={handleAddProductToBag}
              />
            ))}
          </div>

          {activeFilter === "Todo" && filteredProducts.length > 5 && (
            <div className="mt-9 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllProducts((v) => !v)}
                className="min-h-[40px] rounded-full bg-[#EFEAE1] px-6 text-[12.5px] font-semibold text-[#151412] transition-colors hover:bg-[#E2D6C5] cursor-pointer"
              >
                {showAllProducts
                  ? "Mostrar selección principal (5)"
                  : `Ver todas las piezas (${filteredProducts.length})`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4. CONFECCIÓN A MEDIDA: 100% ancho táctil en móvil (selector moderno con clip-path) + banner horizontal intacto en escritorio */}
      <section
        id="a-medida-banner"
        aria-label="Confección a medida Judith Buti"
        className="bg-[#FAF8F5] pb-14 lg:px-8 lg:pb-24"
      >
        {/* VERSIÓN MÓVIL (< lg): Full-bleed 100% ancho con selector táctil editorial */}
        <div
          data-mobile-bespoke
          className="relative min-h-[540px] w-full overflow-hidden bg-[#151412] text-[#FAF8F5] lg:hidden"
        >
          {/* Capas fotográficas reales con revelación moderna clip-path en GPU */}
          {BESPOKE_MOBILE_STYLES.map((styleItem, idx) => {
            const active = idx === bespokeIdx;
            return (
              <div
                key={styleItem.id}
                aria-hidden={!active}
                className="absolute inset-0 transition-[clip-path,transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  clipPath: active
                    ? "inset(0% 0% 0% 0%)"
                    : "inset(0% 0% 100% 0%)",
                  transform: active ? "scale(1)" : "scale(1.05)",
                  opacity: active ? 1 : 0.35,
                  zIndex: active ? 2 : 1,
                }}
              >
                <Image
                  src={styleItem.image}
                  alt={`${styleItem.chip} — ${styleItem.headline}`}
                  fill
                  sizes="100vw"
                  className="object-cover object-top"
                />
              </div>
            );
          })}

          {/* Velo superior e inferior para contraste editorial limpio */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-b from-[#151412]/55 via-[#151412]/15 to-[#151412]/92"
          />

          {/* Selector táctil superior de silueta/tela */}
          <div className="relative z-10 flex items-center justify-between gap-2 px-4 pt-5">
            <div
              role="tablist"
              aria-label="Explorar estilos de confección a medida"
              className="inline-flex items-center gap-1 rounded-full border border-[#FAF8F5]/16 bg-[#151412]/55 p-1 backdrop-blur-md"
            >
              {BESPOKE_MOBILE_STYLES.map((styleItem, idx) => {
                const active = idx === bespokeIdx;
                return (
                  <button
                    key={styleItem.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setBespokeIdx(idx)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#FAF8F5] text-[#151412]"
                        : "text-[#FAF8F5]/82 hover:text-[#FAF8F5]"
                    }`}
                  >
                    {styleItem.chip}
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[10.5px] tracking-[0.14em] text-[#FAF8F5]/80 tabular-nums">
              {activeBespoke.index}/0{BESPOKE_MOBILE_STYLES.length}
            </span>
          </div>

          {/* Contenido editorial inferior */}
          <div className="relative z-10 mt-64 px-5 pb-7 pt-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FAF8F5]/72">
              Confección a medida · {activeBespoke.headline}
            </p>
            <h2 className="font-display mt-1.5 text-[34px] font-normal leading-[1.06] tracking-[-0.015em] text-[#FAF8F5]">
              Diseño único en cada detalle
            </h2>
            <p className="mt-2 max-w-[34ch] text-[13px] leading-relaxed text-[#FAF8F5]/82">
              {activeBespoke.detail}
            </p>

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => openCustomOrder(activeBespoke.prefill)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#FAF8F5] px-5 text-[12.5px] font-semibold text-[#151412] transition-colors hover:bg-[#EDE3D4] cursor-pointer"
              >
                <span>Pedir este diseño</span>
                <span aria-hidden="true">→</span>
              </button>
              <Link
                href="/a-medida"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#FAF8F5]/28 px-4 text-[12px] font-medium text-[#FAF8F5] transition-colors hover:bg-[#FAF8F5]/10"
              >
                Proceso
              </Link>
            </div>
          </div>
        </div>

        {/* VERSIÓN ESCRITORIO (lg:): Sin cambios — banner horizontal con tríptico */}
        <div className="mx-auto hidden max-w-[1360px] lg:block">
          <div className="grid grid-cols-12 overflow-hidden rounded-2xl bg-[#1C1C1F] text-[#FAF8F5]">
            <div className="col-span-5 flex flex-col justify-center p-12">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FAF8F5]/65">
                Confección a medida
              </p>
              <h2 className="font-display mt-2 text-[40px] font-normal leading-[1.08] tracking-[-0.015em] text-[#FAF8F5]">
                Diseño único en cada detalle
              </h2>
              <p className="mt-3 max-w-[38ch] text-[13.5px] leading-relaxed text-[#FAF8F5]/75">
                Telas frescas, cortes modernos y entalle artesanal hecho sobre
                tus medidas en nuestro taller de Mingueo.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => openCustomOrder()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FAF8F5] px-5 text-[13px] font-semibold text-[#151412] transition-colors hover:bg-[#EDE3D4] cursor-pointer"
                >
                  <span>Pedir a medida</span>
                  <span aria-hidden="true">→</span>
                </button>
                <Link
                  href="/a-medida"
                  className="text-[12.5px] font-medium text-[#FAF8F5]/80 underline underline-offset-4 transition-colors hover:text-[#FAF8F5]"
                >
                  Ver proceso en taller
                </Link>
              </div>
            </div>

            <div className="col-span-7 grid min-h-[320px] grid-cols-3">
              <div className="relative overflow-hidden bg-[#262523]">
                <Image
                  src="/images/reales/real-01.avif"
                  alt="Vestido de gala Judith Buti"
                  fill
                  sizes="20vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="relative overflow-hidden bg-[#2F2D29]">
                <Image
                  src="/images/reales/real-09.avif"
                  alt="Vestido blanco strapless confeccionado en taller"
                  fill
                  sizes="20vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="relative overflow-hidden bg-[#3A352E]">
                <Image
                  src="/images/reales/real-05.avif"
                  alt="Detalle de vestido carmín Judith Buti"
                  fill
                  sizes="20vw"
                  className="object-cover object-top brightness-90"
                />
                <div className="absolute inset-0 flex items-center justify-center p-3">
                  <div className="rounded-lg bg-[#FAF8F5]/94 px-3.5 py-4 text-center text-[#151412] shadow-lg">
                    <p className="font-display text-[17px] tracking-[0.06em] uppercase">
                      Judith Buti
                    </p>
                    <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#7C7770]">
                      Hecho en Mingueo
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PORTAL TIPOGRÁFICO JUDITH (CONSERVADO + portada editorial minimalista sobre el velo) */}
      <section
        id="taller-portal"
        ref={zoomSectionRef}
        aria-label="Taller de Judith Buti en Mingueo"
        className="relative h-[190svh] bg-[#151412] text-white md:h-[235svh]"
      >
        <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden">
          <div
            ref={zoomWindowRef}
            className="absolute inset-0 bg-[#151412] will-change-transform"
            style={{
              transform: "scale3d(1.06, 1.06, 1)",
              filter: "brightness(0.78)",
            }}
          >
            {/* Fondo ambiental difuminado suave para llenar los laterales sin recortar la foto */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/judith-taller-nueva.avif"
              alt=""
              aria-hidden="true"
              width={963}
              height={1024}
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover object-center opacity-45 blur-2xl"
            />
            {/* Fotografía principal 100% completa y centrada en móvil y escritorio */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/judith-taller-nueva.avif"
              alt="Judith Peña Zabaleta en el taller de Judith Boutique"
              width={963}
              height={1024}
              loading="lazy"
              decoding="async"
              className="relative z-[1] h-full w-full object-contain object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[2] bg-gradient-to-t from-[#151412]/72 via-[#151412]/28 to-[#151412]/42"
            />
          </div>

          <svg
            ref={zoomSvgMobileRef}
            aria-hidden="true"
            viewBox="0 0 420 840"
            preserveAspectRatio="xMidYMid slice"
            shapeRendering="geometricPrecision"
            className="pointer-events-none absolute inset-0 z-[3] h-full w-full origin-center md:hidden"
          >
            <defs>
              <radialGradient id="judith-veil-grad-m" cx="50%" cy="50%" r="65%">
                <stop offset="0%" stopColor="#FAF6EE" />
                <stop offset="100%" stopColor="#E6D9C5" />
              </radialGradient>
              <mask id="judith-portal-mask-mobile" maskUnits="userSpaceOnUse">
                <rect width="420" height="840" fill="#ffffff" />
                <text
                  x="210"
                  y="420"
                  fill="#000000"
                  textAnchor="middle"
                  dominantBaseline="central"
                  textRendering="geometricPrecision"
                  style={{
                    fontFamily: "var(--font-display), Georgia, serif",
                    fontWeight: 400,
                    fontSize: "54px",
                    letterSpacing: "0.02em",
                  }}
                >
                  JUDITH BUTI
                </text>
              </mask>
            </defs>
            <rect
              width="420"
              height="840"
              fill="url(#judith-veil-grad-m)"
              mask="url(#judith-portal-mask-mobile)"
            />
          </svg>

          <svg
            ref={zoomSvgDesktopRef}
            aria-hidden="true"
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            shapeRendering="geometricPrecision"
            className="pointer-events-none absolute inset-0 z-[3] hidden h-full w-full origin-center md:block"
          >
            <defs>
              <radialGradient id="judith-veil-grad-d" cx="50%" cy="50%" r="68%">
                <stop offset="0%" stopColor="#FAF6EE" />
                <stop offset="100%" stopColor="#E6D9C5" />
              </radialGradient>
              <mask id="judith-portal-mask-desktop" maskUnits="userSpaceOnUse">
                <rect width="1600" height="900" fill="#ffffff" />
                <text
                  x="800"
                  y="450"
                  fill="#000000"
                  textAnchor="middle"
                  dominantBaseline="central"
                  textRendering="geometricPrecision"
                  style={{
                    fontFamily: "var(--font-display), Georgia, serif",
                    fontWeight: 400,
                    fontSize: "190px",
                    letterSpacing: "0.02em",
                  }}
                >
                  JUDITH BUTI
                </text>
              </mask>
            </defs>
            <rect
              width="1600"
              height="900"
              fill="url(#judith-veil-grad-d)"
              mask="url(#judith-portal-mask-desktop)"
            />
          </svg>

          {/* Composición sobria y minimalista sobre el velo antes de abrirse */}
          <div
            ref={zoomVeilDecorRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[5] flex flex-col items-center justify-between px-6 pt-24 pb-16 text-[#151412] transition-opacity duration-200 md:py-24"
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#4D4A46]">
                Casa Taller · Mingueo, La Guajira
              </span>
              <span className="h-7 w-px bg-[#151412]/20" />
            </div>

            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex items-center gap-3.5">
                <span className="h-px w-8 bg-[#151412]/25 sm:w-12" />
                <span className="font-mono text-[10.5px] uppercase tracking-[0.24em] text-[#151412]/80">
                  Boutique &amp; Atelier
                </span>
                <span className="h-px w-8 bg-[#151412]/25 sm:w-12" />
              </div>
              <p className="font-display text-[19px] italic tracking-[-0.01em] text-[#4D4A46] sm:text-[21px]">
                Por Judith Peña Zabaleta
              </p>
              <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#7C7770]">
                Desliza para descubrir ↓
              </span>
            </div>
          </div>

          <div
            ref={zoomContentRef}
            className="relative z-10 mx-auto max-w-[720px] px-6 text-center will-change-transform"
            style={{
              opacity: 0,
              transform: "translate3d(0, 28px, 0) scale(0.97)",
            }}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FAF8F5]/80">
              Mingueo, Dibulla · La Guajira
            </p>
            <h2 className="display-l mt-3 text-[#FAF8F5] drop-shadow-xs">
              Cosido en series cortas y{" "}
              <em className="italic">sobre tus medidas</em>
            </h2>
            <p className="mx-auto mt-4 max-w-[44ch] text-[14px] leading-relaxed text-[#FAF8F5]/90 sm:text-[15px]">
              Cada pieza nace en nuestra mesa de Mingueo con telas frescas para
              el clima guajiro y entalle artesanal incluido.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openCustomOrder()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FAF8F5] px-6 text-[13px] font-semibold text-[#151412] transition-colors hover:bg-[#EDE3D4] cursor-pointer"
              >
                <span>Encargar a medida</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BANDA CLARA NEWSLETTER (Estilo "Join Our Newsletter" exacto de la imagen VELORA) */}
      <section
        id="newsletter"
        aria-label="Suscríbete a novedades de Judith Buti"
        className="relative overflow-hidden bg-[#EFEAE1] px-5 py-12 sm:px-8 md:py-14"
      >
        {/* Detalle botánico sutil de línea fina a la izquierda */}
        <svg
          aria-hidden="true"
          width="110"
          height="110"
          viewBox="0 0 110 110"
          fill="none"
          className="pointer-events-none absolute -bottom-3 left-2 text-[#151412]/10 sm:left-8"
        >
          <path
            d="M18 102 C34 74, 48 48, 76 16"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M42 64 C24 58, 18 44, 30 36 C42 40, 46 52, 42 64Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M54 46 C70 42, 82 48, 78 60 C64 62, 56 54, 54 46Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
        </svg>

        <div className="relative z-10 mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-[28px] leading-tight tracking-[-0.02em] text-[#151412] sm:text-[32px]">
              Únete a nuestra lista
            </h2>
            <p className="mt-1.5 max-w-[44ch] text-[13px] leading-relaxed text-[#4D4A46]">
              Sé la primera en conocer nuevas piezas, ediciones cortas y citas
              de confección en taller.
            </p>
          </div>

          <div className="w-full md:w-auto">
            {newsletterSubscribed ? (
              <p className="rounded-lg bg-[#FAF8F5] px-5 py-3 text-[13px] font-medium text-[#151412] shadow-xs">
                ¡Listo! Quedaste registrada para recibir nuestras novedades.
              </p>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                className="flex w-full flex-col gap-2 sm:flex-row md:w-[440px]"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Tu correo electrónico
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Tu correo electrónico"
                  className="min-h-[44px] flex-1 rounded-lg bg-[#FFFFFF] px-4 text-[13px] text-[#151412] shadow-xs outline-none ring-1 ring-[#151412]/10 placeholder:text-[#7C7770] focus:ring-[#151412]"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#151412] px-5 text-[12.5px] font-semibold text-[#FAF8F5] transition-colors hover:bg-[#B83227] cursor-pointer"
                >
                  <span>Suscribirme</span>
                  <span aria-hidden="true">→</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
