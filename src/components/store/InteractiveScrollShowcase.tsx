"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SHOWCASE_PRODUCTS, type RailGarment } from "@/content/rail-data";
import { useBag } from "./BagContext";

const HERO_BANNERS = [
  {
    eyebrow: "Nueva serie",
    titlePre: "Esenciales del",
    titleItalic: "Caribe",
    description:
      "Vestidos frescos y siluetas fluidas en series cortas desde Mingueo.",
    image: "/images/reales/real-02.avif",
    itemName: "Caftán Degradado Atardecer",
    itemPrice: "$220.000 COP",
    href: "/coleccion/caftan-degradado-atardecer",
    cta: "Ver prenda",
  },
  {
    eyebrow: "Noche & Eventos",
    titlePre: "Noches de",
    titleItalic: "Gala",
    description:
      "Satín líquido y cortes asimétricos pensados para celebraciones bajo la brisa guajira.",
    image: "/images/reales/real-01.avif",
    itemName: "Vestido Gala Capa Malva",
    itemPrice: "$285.000 COP",
    href: "/coleccion/vestido-gala-capa-malva",
    cta: "Ver prenda",
  },
  {
    eyebrow: "Edición Especial",
    titlePre: "Bodas &",
    titleItalic: "Celebraciones",
    description:
      "Siluetas blancas con corset entallado y caída amplia para ceremonias al aire libre.",
    image: "/images/reales/real-09.avif",
    itemName: "Vestido Blanco Strapless",
    itemPrice: "$275.000 COP",
    href: "/coleccion/vestido-blanco-strapless",
    cta: "Ver prenda",
  },
  {
    eyebrow: "Selección Boutique",
    titlePre: "Color de",
    titleItalic: "Temporada",
    description:
      "Tonos vibrantes en crepé ligero y conjuntos listos para lucir todo el día.",
    image: "/images/reales/real-05.avif",
    itemName: "Vestido Maxi Rojo Carmín",
    itemPrice: "$235.000 COP",
    href: "/coleccion/vestido-maxi-rojo-carmin",
    cta: "Ver prenda",
  },
] as const;

export function InteractiveScrollShowcase() {
  const { addItem, openBag } = useBag();
  const [selectedCategory, setSelectedCategory] = useState<string>("Todo");
  const [bannerIndex, setBannerIndex] = useState(0);
  const [bannerPaused, setBannerPaused] = useState(false);

  const zoomSectionRef = useRef<HTMLElement>(null);
  const zoomWindowRef = useRef<HTMLDivElement>(null);
  const zoomSvgDesktopRef = useRef<SVGSVGElement>(null);
  const zoomSvgMobileRef = useRef<SVGSVGElement>(null);
  const zoomContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bannerPaused) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const timer = window.setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % HERO_BANNERS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [bannerPaused]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    let rafId = 0;
    let targetP = 0;
    let smoothP = 0;

    const applyPortal = (p: number) => {
      const zoomT = Math.max(0, Math.min(1, p / 0.72));
      const portalScale = 1 + Math.pow(zoomT, 2.15) * 16;
      const veilOpacity = 1 - smoothstep(0.36, 0.74, p);
      const photoT = smoothstep(0.12, 0.85, p);
      const contentT = smoothstep(0.5, 0.86, p);

      if (zoomWindowRef.current) {
        const bgScale = 1.04 - photoT * 0.04;
        const brightness = 0.72 - photoT * 0.16;
        zoomWindowRef.current.style.transform = `scale3d(${bgScale.toFixed(3)}, ${bgScale.toFixed(3)}, 1)`;
        zoomWindowRef.current.style.filter = `brightness(${brightness.toFixed(3)})`;
      }
      for (const svg of [zoomSvgDesktopRef.current, zoomSvgMobileRef.current]) {
        if (svg) {
          svg.style.opacity = veilOpacity.toFixed(3);
          svg.style.transform = `scale(${portalScale.toFixed(3)})`;
        }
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

    const tick = () => {
      rafId = 0;
      if (reduced) {
        smoothP = targetP;
      } else {
        smoothP += (targetP - smoothP) * 0.14;
      }
      applyPortal(smoothP);
      if (!reduced && Math.abs(targetP - smoothP) > 0.0005) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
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

  const activeBanner = HERO_BANNERS[bannerIndex];

  // Bloque 1 ("Prendas destacadas"): primeros 6 productos en grid 3x2 (móvil 2 cols)
  const bestSellingProducts = useMemo(() => SHOWCASE_PRODUCTS.slice(0, 6), []);

  // Bloque 2 ("Tendencias de temporada"): hasta 6 productos filtrados (priorizando los más recientes al inicio en "Todo")
  const featuredProducts = useMemo(() => {
    const ordered = [...SHOWCASE_PRODUCTS].reverse();
    const list =
      selectedCategory === "Todo"
        ? ordered
        : ordered.filter((g) => g.category === selectedCategory);
    return list.slice(0, 6);
  }, [selectedCategory]);

  const vestidosCount = useMemo(
    () => SHOWCASE_PRODUCTS.filter((g) => g.category === "Vestidos").length,
    []
  );
  const conjuntosCount = useMemo(
    () => SHOWCASE_PRODUCTS.filter((g) => g.category === "Conjuntos").length,
    []
  );

  const categoryCards = useMemo(
    () => [
      {
        key: "Vestidos",
        label: "Vestidos",
        count: `${vestidosCount} piezas`,
        image: "/images/reales/real-03.avif",
      },
      {
        key: "Conjuntos",
        label: "Conjuntos",
        count: `${conjuntosCount} piezas`,
        image: "/images/reales/real-06.avif",
      },
      {
        key: "Todo",
        label: "Colección Completa",
        count: `${SHOWCASE_PRODUCTS.length} piezas`,
        image: "/images/reales/real-07.avif",
      },
    ],
    [vestidosCount, conjuntosCount]
  );

  const handleQuickAdd = (g: RailGarment) => {
    const firstAvail = g.variants.find((v) => v.available)?.size ?? "M";
    addItem(g, firstAvail, 1);
    openBag();
  };

  const renderProductCard = (g: RailGarment) => (
    <article
      key={g.id}
      className="group relative z-10 flex flex-col rounded-2xl bg-[#FFFFFF] p-1.5 pb-3 shadow-[0_6px_22px_-8px_rgba(21,20,18,0.1)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:rounded-3xl sm:p-2 sm:pb-3.5 [@media(hover:hover)]:hover:z-20 [@media(hover:hover)]:hover:-translate-y-1.5 [@media(hover:hover)]:hover:shadow-[0_22px_40px_-12px_rgba(21,20,18,0.18)]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#F7F5F0] sm:rounded-2xl">
        <Link href={`/coleccion/${g.slug}`} className="block h-full w-full">
          <Image
            src={g.images.wear}
            alt={`${g.title} — ${g.colorLabel}`}
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw"
            className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:scale-[1.05]"
          />
        </Link>
        <button
          type="button"
          aria-label={`Añadir ${g.title} a la bolsa`}
          onClick={() => handleQuickAdd(g)}
          className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-[#FFFFFF]/95 text-[#151412] shadow-sm transition-colors hover:bg-[#151412] hover:text-white cursor-pointer sm:right-2.5 sm:top-2.5 sm:size-9"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-3.5 sm:size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
        </button>
      </div>

      <div className="mt-2.5 px-1 sm:mt-3 sm:px-1.5">
        <Link
          href={`/coleccion/${g.slug}`}
          className="block line-clamp-1 text-[12.5px] font-semibold leading-snug tracking-[-0.01em] text-[#151412] hover:text-[#B83227] sm:text-[14.5px]"
        >
          {g.title}
        </Link>
        <p className="mt-0.5 text-[11.5px] font-medium text-[#7C7770] tabular-nums sm:text-[13px]">
          {g.priceFormatted} COP
        </p>
      </div>
    </article>
  );

  return (
    <>
      {/* SECCIÓN 2: DOBLE BANNER SUPERIOR ASIMÉTRICO + BANNERS PROMOCIONALES + 3 CATEGORÍAS */}
      <section
        id="lookbook"
        aria-label="Colecciones y categorías de Judith Buti"
        className="jb-warm-alt px-5 py-12 text-[#151412] sm:px-10 md:py-16"
      >
        <div className="relative z-10 mx-auto max-w-[1440px]">
          {/* Fila 1: Banner ancho (2/3) + Tarjeta vertical lateral (1/3) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
            <div
              onMouseEnter={() => setBannerPaused(true)}
              onMouseLeave={() => setBannerPaused(false)}
              className="relative overflow-hidden rounded-3xl bg-[#F2EDE6] shadow-xs lg:col-span-8"
            >
              <div className="grid min-h-[340px] grid-cols-12 items-center sm:min-h-[400px] lg:min-h-[440px]">
                <div className="relative col-span-6 h-full min-h-[320px] sm:col-span-6 lg:col-span-7">
                  {HERO_BANNERS.map((slide, idx) => (
                    <Image
                      key={slide.image}
                      src={slide.image}
                      alt={`${slide.titlePre} ${slide.titleItalic} — ${slide.itemName}`}
                      fill
                      priority={idx === 0}
                      sizes="(min-width: 1024px) 42vw, 48vw"
                      className={`object-cover object-top transition-all duration-700 ease-out ${
                        idx === bannerIndex
                          ? "opacity-100 scale-100"
                          : "pointer-events-none opacity-0 scale-[1.02]"
                      }`}
                    />
                  ))}
                </div>

                <div className="col-span-6 flex flex-col justify-center p-4 sm:col-span-6 sm:p-8 lg:col-span-5">
                  <span className="inline-block self-start rounded-full bg-[#FFFFFF]/90 px-3 py-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#151412]">
                    {activeBanner.eyebrow}
                  </span>
                  <h2 className="display-l mt-3">
                    {activeBanner.titlePre}{" "}
                    <em className="italic">{activeBanner.titleItalic}</em>
                  </h2>
                  <p className="mt-2.5 hidden text-[13.5px] leading-relaxed text-[#4D4A46] sm:block">
                    {activeBanner.description}
                  </p>
                  <p className="mt-2 font-mono text-[11px] font-medium text-[#151412] tabular-nums">
                    {activeBanner.itemPrice}
                  </p>
                  <div className="mt-4 sm:mt-5">
                    <Link
                      href={activeBanner.href}
                      className="btn-primary min-h-[40px] px-5 text-[12px] sm:min-h-[44px] sm:px-6 sm:text-[13px]"
                    >
                      {activeBanner.cta}
                    </Link>
                  </div>

                  <div
                    className="mt-5 flex items-center gap-1.5"
                    role="tablist"
                    aria-label="Cambiar temática del banner"
                  >
                    {HERO_BANNERS.map((slide, idx) => {
                      const active = idx === bannerIndex;
                      return (
                        <button
                          key={slide.eyebrow}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={`Ver ${slide.titlePre} ${slide.titleItalic}`}
                          onClick={() => setBannerIndex(idx)}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            active
                              ? "w-6 bg-[#151412]"
                              : "w-1.5 bg-[#151412]/25 hover:bg-[#151412]/50"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <Link
              href="/a-medida"
              className="group flex flex-col justify-between overflow-hidden rounded-3xl bg-[#FFFFFF] p-2.5 shadow-[0_6px_22px_-8px_rgba(21,20,18,0.1)] transition-all duration-300 lg:col-span-4 lg:p-3 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_22px_40px_-12px_rgba(21,20,18,0.16)]"
            >
              <div className="relative min-h-[220px] w-full flex-1 overflow-hidden rounded-2xl bg-[#F7F5F0] sm:min-h-[260px]">
                <Image
                  src="/images/reales/real-08.avif"
                  alt="Confección a medida desde Mingueo — Judith Buti"
                  fill
                  sizes="(min-width: 1024px) 30vw, 92vw"
                  className="object-cover object-top transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-105"
                />
              </div>
              <div className="px-3 pt-4 pb-3 text-center">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7C7770]">
                  Taller en Mingueo
                </span>
                <h3 className="display-m mt-1.5 text-[#151412]">
                  Hecho <em className="italic">a medida</em>
                </h3>
                <p className="mt-1 text-[12.5px] text-[#4D4A46]">
                  Entalle personalizado antes del despacho.
                </p>
                <span className="mt-3.5 inline-flex min-h-[38px] items-center justify-center rounded-full bg-[#151412] px-5 text-[12px] font-semibold text-white transition-colors group-hover:bg-[#2C2E33]">
                  Encargar pieza →
                </span>
              </div>
            </Link>
          </div>

          {/* Fila 2: Encabezado centrado + 2 botones CTA */}
          <div className="mt-12 text-center md:mt-16">
            <h2 className="display-l">
              Nueva Temporada <em className="italic">Judith Buti</em>
            </h2>
            <p className="mx-auto mt-2.5 max-w-[46ch] text-[13.5px] leading-relaxed text-[#4D4A46] sm:text-[15px]">
              Prendas confeccionadas en series cortas para el clima del Caribe
              colombiano.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link href="/coleccion" className="btn-primary">
                Ver vestidos →
              </Link>
              <Link href="/a-medida" className="btn-secondary">
                A medida →
              </Link>
            </div>
          </div>

          {/* Fila 3: 2 Banners promocionales medianos (50% / 50%) */}
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            <Link
              href="/coleccion/vestido-maxi-fucsia-panuelo"
              className="group relative flex min-h-[210px] items-center overflow-hidden rounded-3xl bg-[#FFFFFF] shadow-[0_6px_22px_-8px_rgba(21,20,18,0.1)] sm:min-h-[250px]"
            >
              <div className="relative z-10 w-[56%] p-5 sm:p-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7770]">
                  Favorito de boutique
                </p>
                <h3 className="display-m mt-1.5 text-[#151412]">
                  Vestidos <em className="italic">de Día</em>
                </h3>
                <p className="mt-1.5 text-[12.5px] text-[#4D4A46]">
                  Siluetas amplias con caída ligera.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#151412] group-hover:text-[#B83227]">
                  Explorar →
                </span>
              </div>
              <div className="relative h-full min-h-[210px] w-[44%] sm:min-h-[250px]">
                <Image
                  src="/images/reales/real-03.avif"
                  alt="Vestidos de Día — Judith Buti"
                  fill
                  sizes="(min-width: 768px) 22vw, 42vw"
                  className="object-cover object-top transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105"
                />
              </div>
            </Link>

            <Link
              href="/coleccion/conjunto-rojo-estampado"
              className="group relative flex min-h-[210px] items-center overflow-hidden rounded-3xl bg-[#FFFFFF] shadow-[0_6px_22px_-8px_rgba(21,20,18,0.1)] sm:min-h-[250px]"
            >
              <div className="relative z-10 w-[56%] p-5 sm:p-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7770]">
                  Dos piezas versátiles
                </p>
                <h3 className="display-m mt-1.5 text-[#151412]">
                  Conjuntos <em className="italic">Caribe</em>
                </h3>
                <p className="mt-1.5 text-[12.5px] text-[#4D4A46]">
                  Blusas anudadas, faldas y shorts.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#151412] group-hover:text-[#B83227]">
                  Explorar →
                </span>
              </div>
              <div className="relative h-full min-h-[210px] w-[44%] sm:min-h-[250px]">
                <Image
                  src="/images/reales/real-06.avif"
                  alt="Conjuntos Caribe — Judith Buti"
                  fill
                  sizes="(min-width: 768px) 22vw, 42vw"
                  className="object-cover object-top transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105"
                />
              </div>
            </Link>
          </div>

          {/* Fila 4: 3 Tarjetas de categorías limpias */}
          <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-5 md:mt-6 md:gap-6">
            {categoryCards.map((cat) => {
              const active = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.key);
                    const target = document.getElementById("tendencias");
                    target?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`group flex flex-col overflow-hidden rounded-2xl bg-[#FFFFFF] p-1.5 pb-2.5 text-center shadow-[0_6px_22px_-8px_rgba(21,20,18,0.1)] transition-all cursor-pointer sm:rounded-3xl sm:p-2 sm:pb-4 ${
                    active ? "ring-2 ring-[#151412]" : ""
                  }`}
                >
                  <span className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F7F5F0] sm:rounded-2xl">
                    <Image
                      src={cat.image}
                      alt={cat.label}
                      fill
                      sizes="(min-width: 768px) 28vw, 30vw"
                      className="object-cover object-top transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105"
                    />
                  </span>
                  <span className="mt-2.5 block text-[11.5px] font-semibold text-[#151412] sm:mt-3 sm:text-[14px]">
                    {cat.label}
                  </span>
                  <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7C7770] sm:text-[11px]">
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: PRENDAS DESTACADAS (Banner vertical izquierdo + Rejilla 3x2 a la derecha) */}
      <section
        id="destacadas"
        aria-label="Prendas destacadas de la temporada"
        className="jb-warm-surface px-5 py-12 text-[#151412] sm:px-10 md:py-20"
      >
        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="text-center">
            <p className="eyebrow justify-center">
              <span
                className="inline-block size-1.5 rounded-full bg-[#B83227]"
                aria-hidden="true"
              />
              Selección de temporada
            </p>
            <h2 className="display-l mt-1.5">
              Prendas <em className="italic">destacadas</em>
            </h2>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:mt-10 lg:grid-cols-12 lg:gap-6">
            {/* Banner vertical izquierdo (sin sombra sobre la foto) */}
            <Link
              href="/coleccion/vestido-gala-capa-malva"
              className="group flex flex-col justify-between overflow-hidden rounded-3xl bg-[#FFFFFF] p-2.5 shadow-[0_6px_22px_-8px_rgba(21,20,18,0.1)] transition-all duration-300 lg:col-span-3 lg:p-3 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_22px_40px_-12px_rgba(21,20,18,0.16)]"
            >
              <div className="px-3 pt-4 pb-4 text-center sm:px-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7770]">
                  Destacado
                </span>
                <h3 className="display-m mt-1.5 text-[#151412]">
                  Noches de <em className="italic">Gala</em>
                </h3>
                <span className="mt-4 inline-flex min-h-[38px] items-center justify-center rounded-full bg-[#151412] px-5 text-[12px] font-semibold text-white transition-colors group-hover:bg-[#2C2E33]">
                  Ver colección
                </span>
              </div>
              <div className="relative min-h-[250px] w-full flex-1 overflow-hidden rounded-2xl bg-[#F7F5F0] sm:min-h-[300px]">
                <Image
                  src="/images/reales/real-01.avif"
                  alt="Noches de Gala — Vestido Gala Capa Malva"
                  fill
                  sizes="(min-width: 1024px) 24vw, 92vw"
                  className="object-cover object-top transition-transform duration-700 [@media(hover:hover)]:group-hover:scale-105"
                />
              </div>
              <div className="px-2 pt-3 pb-1.5 text-center">
                <p className="text-[13px] font-semibold text-[#151412]">
                  Vestido Gala Capa Malva
                </p>
                <p className="mt-0.5 font-mono text-[11.5px] text-[#7C7770] tabular-nums">
                  $285.000 COP
                </p>
              </div>
            </Link>

            {/* Rejilla 3x2 de productos */}
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:col-span-9 lg:gap-6">
              {bestSellingProducts.map(renderProductCard)}
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 4: TENDENCIAS DE TEMPORADA (Rejilla 3x2 a la izquierda + Banner vertical derecho) */}
      <section
        id="tendencias"
        aria-label="Tendencias de temporada y colección"
        className="jb-warm-alt px-5 py-12 text-[#151412] sm:px-10 md:py-20"
      >
        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="flex flex-col items-center text-center">
            <p className="eyebrow justify-center">
              <span
                className="inline-block size-1.5 rounded-full bg-[#B83227]"
                aria-hidden="true"
              />
              Catálogo real
            </p>
            <h2 className="display-l mt-1.5">
              Tendencias de <em className="italic">temporada</em>
            </h2>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {(["Todo", "Vestidos", "Conjuntos"] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[36px] rounded-full px-4 text-[12px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#151412] text-white"
                        : "bg-[#FFFFFF] text-[#4D4A46] shadow-xs hover:bg-[#EFEAE2]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:mt-10 lg:grid-cols-12 lg:gap-6">
            {/* Rejilla 3x2 a la izquierda */}
            <div className="order-2 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:order-1 lg:col-span-9 lg:gap-6">
              {featuredProducts.map(renderProductCard)}
            </div>

            {/* Banner vertical derecho (sin sombra sobre la foto) */}
            <Link
              href="/coleccion/vestido-blanco-strapless"
              className="group order-1 flex flex-col justify-between overflow-hidden rounded-3xl bg-[#FFFFFF] p-2.5 shadow-[0_6px_22px_-8px_rgba(21,20,18,0.1)] transition-all duration-300 lg:order-2 lg:col-span-3 lg:p-3 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_22px_40px_-12px_rgba(21,20,18,0.16)]"
            >
              <div className="px-3 pt-4 pb-4 text-center sm:px-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7770]">
                  Edición Especial
                </span>
                <h3 className="display-m mt-1.5 text-[#151412]">
                  Bodas &amp; <em className="italic">Día</em>
                </h3>
                <span className="mt-4 inline-flex min-h-[38px] items-center justify-center rounded-full bg-[#151412] px-5 text-[12px] font-semibold text-white transition-colors group-hover:bg-[#2C2E33]">
                  Ver pieza
                </span>
              </div>
              <div className="relative min-h-[250px] w-full flex-1 overflow-hidden rounded-2xl bg-[#F7F5F0] sm:min-h-[300px]">
                <Image
                  src="/images/reales/real-09.avif"
                  alt="Bodas y Celebraciones — Vestido Blanco Strapless"
                  fill
                  sizes="(min-width: 1024px) 24vw, 92vw"
                  className="object-cover object-top transition-transform duration-700 [@media(hover:hover)]:group-hover:scale-105"
                />
              </div>
              <div className="px-2 pt-3 pb-1.5 text-center">
                <p className="text-[13px] font-semibold text-[#151412]">
                  Vestido Blanco Strapless
                </p>
                <p className="mt-0.5 font-mono text-[11.5px] text-[#7C7770] tabular-nums">
                  $275.000 COP
                </p>
              </div>
            </Link>
          </div>

          <div className="mt-8 text-center">
            <Link href="/coleccion" className="btn-secondary">
              Ver todas las piezas ({SHOWCASE_PRODUCTS.length}) →
            </Link>
          </div>
        </div>
      </section>

      {/* SECCIÓN 5: PORTAL TIPOGRÁFICO ZOOM-THROUGH (CONSERVADO TAL CUAL) */}
      <section
        id="taller-portal"
        ref={zoomSectionRef}
        aria-label="Taller de Judith Buti en Mingueo"
        className="relative h-[190svh] bg-[#151412] text-white md:h-[240svh]"
      >
        <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden">
          <div
            ref={zoomWindowRef}
            className="absolute inset-0 flex items-center justify-center bg-[#151412] will-change-transform"
            style={{ transform: "scale3d(1.04, 1.04, 1)", filter: "brightness(0.72)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/judy-18-hero-playa.avif"
              alt="Judith Peña Zabaleta en la costa de Dibulla, La Guajira"
              width={1200}
              height={1200}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain object-center"
            />
          </div>

          <svg
            ref={zoomSvgMobileRef}
            aria-hidden="true"
            viewBox="0 0 420 840"
            preserveAspectRatio="xMidYMid slice"
            shapeRendering="geometricPrecision"
            className="pointer-events-none absolute inset-0 h-full w-full origin-center md:hidden"
          >
            <defs>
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
                    fontSize: "112px",
                    letterSpacing: "0.02em",
                  }}
                >
                  JUDITH
                </text>
              </mask>
            </defs>
            <rect width="420" height="840" fill="#FAF8F5" mask="url(#judith-portal-mask-mobile)" />
          </svg>

          <svg
            ref={zoomSvgDesktopRef}
            aria-hidden="true"
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            shapeRendering="geometricPrecision"
            className="pointer-events-none absolute inset-0 hidden h-full w-full origin-center md:block"
          >
            <defs>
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
                    fontSize: "270px",
                    letterSpacing: "0.02em",
                  }}
                >
                  JUDITH
                </text>
              </mask>
            </defs>
            <rect width="1600" height="900" fill="#FAF8F5" mask="url(#judith-portal-mask-desktop)" />
          </svg>

          <div
            ref={zoomContentRef}
            className="relative z-10 mx-auto max-w-[720px] px-6 text-center will-change-transform"
            style={{ opacity: 0, transform: "translate3d(0, 28px, 0) scale(0.97)" }}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/75">
              Mingueo, Dibulla · La Guajira
            </p>
            <h2 className="display-l mt-3 text-white">
              Cosido en series cortas y <em className="italic">sobre tus medidas</em>
            </h2>
            <p className="mx-auto mt-4 max-w-[44ch] text-[14px] leading-relaxed text-white/85 sm:text-[15px]">
              Cada pieza nace en nuestra mesa de Mingueo con telas frescas para
              el clima guajiro y entalle incluido antes del despacho.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link href="/a-medida" className="btn-primary bg-white text-[#151412] hover:bg-[#F2EDE6]">
                Encargar a medida
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 6: BLOQUE DOBLE DE CIERRE (Visítanos / A medida) */}
      <section
        aria-label="Atención y taller en Mingueo"
        className="jb-warm-surface px-5 py-12 text-[#151412] sm:px-10 md:py-20"
      >
        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="text-center">
            <h2 className="display-m">Visítanos o encarga a medida</h2>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            <div className="flex flex-col items-center justify-center rounded-3xl bg-[#151412] px-6 py-10 text-center text-white shadow-xs sm:px-10 sm:py-12">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">
                Mingueo, Dibulla · La Guajira
              </span>
              <h3 className="display-m mt-2 text-white">
                Conoce la <em className="italic">Casa Taller</em>
              </h3>
              <p className="mt-2 max-w-[36ch] text-[13.5px] leading-relaxed text-white/80">
                Pruébate las piezas disponibles y coordina ajustes directos con
                nuestro taller.
              </p>
              <Link
                href="/la-casa"
                className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#FFFFFF] px-6 text-[12.5px] font-semibold text-[#151412] transition-colors hover:bg-[#F2EDE6]"
              >
                Conocer la casa →
              </Link>
            </div>

            <div className="flex flex-col items-center justify-center rounded-3xl bg-[#F2EDE6] px-6 py-10 text-center text-[#151412] shadow-xs sm:px-10 sm:py-12">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7C7770]">
                Asesoría personalizada
              </span>
              <h3 className="display-m mt-2">
                Encarga <em className="italic">sobre tus medidas</em>
              </h3>
              <p className="mt-2 max-w-[36ch] text-[13.5px] leading-relaxed text-[#4D4A46]">
                Envíos a toda Colombia y entalle sin costo adicional antes del
                despacho.
              </p>
              <Link href="/a-medida" className="btn-primary mt-5">
                Solicitar a medida →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
