"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { RAIL_GARMENTS, type RailGarment } from "@/content/rail-data";
import { useBag } from "./BagContext";

const FEATURED_IDS = ["jb-01", "jb-02", "jb-03", "jb-05"] as const;

const CATEGORY_CARDS = [
  { key: "Todo", label: "Todo", image: "/images/rail/g2-front.avif" },
  { key: "Vestidos", label: "Vestidos", image: "/images/rail/g5-front.avif" },
  { key: "Conjuntos", label: "Conjuntos", image: "/images/rail/g4-front.avif" },
  { key: "Tops", label: "Tops", image: "/images/rail/g1-front.avif" },
] as const;

export function InteractiveScrollShowcase() {
  const { addItem, openBag } = useBag();
  const [selectedCategory, setSelectedCategory] = useState<string>("Todo");

  const zoomSectionRef = useRef<HTMLElement>(null);
  const zoomWindowRef = useRef<HTMLDivElement>(null);
  const zoomSvgDesktopRef = useRef<SVGSVGElement>(null);
  const zoomSvgMobileRef = useRef<SVGSVGElement>(null);
  const zoomContentRef = useRef<HTMLDivElement>(null);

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
        const bgScale = 1.18 - photoT * 0.1;
        const brightness = 0.68 - photoT * 0.18;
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

  const featuredGarments = useMemo(
    () =>
      FEATURED_IDS.map(
        (id) => RAIL_GARMENTS.find((g) => g.id === id) ?? RAIL_GARMENTS[0]
      ),
    []
  );

  const trendingGarments = useMemo(() => {
    const list =
      selectedCategory === "Todo"
        ? RAIL_GARMENTS
        : RAIL_GARMENTS.filter((g) => g.category === selectedCategory);
    return list.slice(0, 4);
  }, [selectedCategory]);

  const handleQuickAdd = (g: RailGarment) => {
    const firstAvail = g.variants.find((v) => v.available)?.size ?? "M";
    addItem(g, firstAvail, 1);
    openBag();
  };

  return (
    <>
      {/* SECCIÓN 2: PRENDAS DESTACADAS (Rejilla limpia de 2 columnas en móvil / 4 en desktop) */}
      <section
        id="destacadas"
        aria-label="Prendas destacadas de la temporada"
        className="jb-warm-alt px-5 py-14 text-[#151412] sm:px-10 md:py-20"
      >
        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">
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
            <Link
              href="/coleccion"
              className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#151412] underline underline-offset-4 hover:text-[#B83227]"
            >
              Ver todas
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3.5 sm:gap-5 md:mt-10 md:grid-cols-4 md:gap-6">
            {featuredGarments.map((g) => (
              <article key={g.id} className="group relative z-10 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-20 hover:-translate-y-2.5 hover:scale-[1.03]">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-xs transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:shadow-[0_24px_42px_-12px_rgba(21,20,18,0.22)] group-hover:ring-1 group-hover:ring-[#151412]/12 sm:rounded-3xl">
                  <Link href={`/coleccion/${g.slug}`} className="block h-full w-full">
                    <Image
                      src={g.images.wear}
                      alt={`${g.title} — ${g.colorLabel}`}
                      fill
                      sizes="(min-width: 768px) 24vw, 46vw"
                      className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                    />
                  </Link>
                  <button
                    type="button"
                    aria-label={`Añadir ${g.title} a la bolsa`}
                    onClick={() => handleQuickAdd(g)}
                    className="absolute right-2.5 top-2.5 flex size-9 items-center justify-center rounded-full bg-[#FFFFFF]/95 text-[#151412] shadow-sm transition-colors hover:bg-[#151412] hover:text-white cursor-pointer sm:right-3 sm:top-3"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4"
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

                <div className="mt-2.5 px-0.5 sm:mt-3">
                  <Link
                    href={`/coleccion/${g.slug}`}
                    className="block truncate text-[14px] font-semibold tracking-[-0.01em] text-[#151412] hover:text-[#B83227] sm:text-[15px]"
                  >
                    {g.title}
                  </Link>
                  <p className="mt-0.5 text-[13px] font-medium text-[#4D4A46] tabular-nums">
                    {g.priceFormatted} COP
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: BANNER PROMOCIONAL + TIRA DE CATEGORÍAS + REJILLA EN 2 COLUMNAS (Referencia Pantalla 1) */}
      <section
        id="lookbook"
        aria-label="Colección y categorías de Judith Buti"
        className="jb-warm-surface px-5 py-12 text-[#151412] sm:px-10 md:py-20"
      >
        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F4EAE1] via-[#F6EFE8] to-[#EDE2D6] px-6 py-7 shadow-xs sm:px-10 sm:py-10">
            <div className="grid grid-cols-12 items-center gap-4">
              <div className="col-span-7 sm:col-span-7 md:col-span-6">
                <span className="inline-block rounded-full bg-[#FFFFFF]/90 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#151412]">
                  Nueva serie
                </span>
                <h2 className="display-l mt-3">
                  Esenciales del <em className="italic">Caribe</em>
                </h2>
                <p className="mt-2 max-w-[34ch] text-[13px] leading-relaxed text-[#4D4A46] sm:text-[14px]">
                  Vestidos frescos y blusas entalladas en series cortas desde
                  Mingueo.
                </p>
                <div className="mt-5">
                  <Link href="/coleccion" className="btn-primary min-h-[40px] px-5 text-[12.5px]">
                    Ver colección
                  </Link>
                </div>
              </div>

              <div className="col-span-5 flex justify-end sm:col-span-5 md:col-span-6">
                <div className="relative aspect-[3/4] w-full max-w-[160px] overflow-hidden rounded-2xl bg-[#FFFFFF]/40 sm:max-w-[230px]">
                  <Image
                    src="/images/rail/g2-wear.avif"
                    alt="Esenciales del Caribe — Judith Buti"
                    fill
                    sizes="(min-width: 768px) 230px, 38vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-9 md:mt-12">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[#151412] sm:text-[20px]">
                Categorías
              </h3>
              <Link
                href="/coleccion"
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7C7770] hover:text-[#151412]"
              >
                Ver todas
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2.5 sm:gap-4 md:max-w-[560px]">
              {CATEGORY_CARDS.map((cat) => {
                const active = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setSelectedCategory(cat.key)}
                    className="group flex flex-col items-center text-center cursor-pointer"
                  >
                    <span
                      className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl transition-all ${
                        active
                          ? "bg-[#FFFFFF] ring-2 ring-[#151412] shadow-xs"
                          : "bg-[#FFFFFF]/80 hover:bg-[#FFFFFF]"
                      }`}
                    >
                      <Image
                        src={cat.image}
                        alt={cat.label}
                        fill
                        sizes="(min-width: 768px) 120px, 22vw"
                        className={`object-contain p-2 transition-transform duration-300 group-hover:scale-105 ${cat.key === "Tops" ? "translate-y-[16%] scale-[1.2]" : ""}`}
                      />
                    </span>
                    <span
                      className={`mt-2 text-[12px] font-medium ${
                        active ? "font-semibold text-[#151412]" : "text-[#4D4A46]"
                      }`}
                    >
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-9 md:mt-12">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[#151412] sm:text-[20px]">
                {selectedCategory === "Todo"
                  ? "Tendencias de temporada"
                  : selectedCategory}
              </h3>
              <Link
                href="/coleccion"
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7C7770] hover:text-[#151412]"
              >
                Catálogo →
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4 md:gap-6">
              {trendingGarments.map((g) => (
                <article key={g.id} className="group relative z-10 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-20 hover:-translate-y-2.5 hover:scale-[1.03]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-xs transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:shadow-[0_24px_42px_-12px_rgba(21,20,18,0.22)] group-hover:ring-1 group-hover:ring-[#151412]/12 sm:rounded-3xl">
                    <Link href={`/coleccion/${g.slug}`} className="block h-full w-full">
                      <Image
                        src={g.images.wear}
                        alt={`${g.title} — ${g.colorLabel}`}
                        fill
                        sizes="(min-width: 768px) 24vw, 46vw"
                        className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                      />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Añadir ${g.title} a la bolsa`}
                      onClick={() => handleQuickAdd(g)}
                      className="absolute right-2.5 top-2.5 flex size-9 items-center justify-center rounded-full bg-[#FFFFFF]/95 text-[#151412] shadow-sm transition-colors hover:bg-[#151412] hover:text-white cursor-pointer sm:right-3 sm:top-3"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-4"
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

                  <div className="mt-2.5 px-0.5 sm:mt-3">
                    <Link
                      href={`/coleccion/${g.slug}`}
                      className="block truncate text-[14px] font-semibold tracking-[-0.01em] text-[#151412] hover:text-[#B83227] sm:text-[15px]"
                    >
                      {g.title}
                    </Link>
                    <p className="mt-0.5 text-[13px] font-medium text-[#4D4A46] tabular-nums">
                      {g.priceFormatted} COP
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 4: PORTAL TIPOGRÁFICO ZOOM-THROUGH */}
      <section
        id="taller-portal"
        ref={zoomSectionRef}
        aria-label="Taller de Judith Buti en Mingueo"
        className="relative h-[190svh] bg-[#151412] text-white md:h-[240svh]"
      >
        <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden">
          <div
            ref={zoomWindowRef}
            className="absolute inset-0 will-change-transform"
            style={{ transform: "scale3d(1.18, 1.18, 1)", filter: "brightness(0.68)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/judy-18-hero-playa.avif"
              alt="Judith Peña Zabaleta en la costa de Dibulla, La Guajira"
              width={1200}
              height={1200}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-[34%_18%] md:object-[34%_24%] md:translate-x-[6%]"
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

      {/* SECCIÓN 5: MINI-PERCHERO DE CIERRE */}
      <section
        aria-label="Resumen del perchero"
        className="jb-warm-surface px-5 py-14 text-[#151412] sm:px-10 md:py-24"
      >
        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">
                <span className="inline-block size-1.5 rounded-full bg-[#B83227]" aria-hidden="true" />
                Colección completa
              </p>
              <h2 className="display-m mt-1.5">Todas las piezas disponibles</h2>
            </div>
            <Link href="/coleccion" className="btn-secondary self-start bg-[#FFFFFF] sm:self-auto">
              Ver catálogo completo
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 md:mt-10 lg:grid-cols-3">
            {RAIL_GARMENTS.map((g) => (
              <article key={g.id} className="group relative z-10 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-20 hover:-translate-y-2.5 hover:scale-[1.03]">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-xs transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:shadow-[0_24px_42px_-12px_rgba(21,20,18,0.22)] group-hover:ring-1 group-hover:ring-[#151412]/12 sm:rounded-3xl">
                  <Link href={`/coleccion/${g.slug}`} className="block h-full w-full">
                    <Image
                      src={g.images.wear}
                      alt={`${g.title} — ${g.colorLabel}`}
                      fill
                      sizes="(min-width: 1024px) 16vw, (min-width: 640px) 30vw, 46vw"
                      className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                    />
                  </Link>
                  <button
                    type="button"
                    aria-label={`Añadir ${g.title} a la bolsa`}
                    onClick={() => handleQuickAdd(g)}
                    className="absolute right-2.5 top-2.5 flex size-9 items-center justify-center rounded-full bg-[#FFFFFF]/95 text-[#151412] shadow-sm transition-colors hover:bg-[#151412] hover:text-white cursor-pointer sm:right-3 sm:top-3"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4"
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

                <div className="mt-2.5 px-0.5 sm:mt-3">
                  <Link
                    href={`/coleccion/${g.slug}`}
                    className="block truncate text-[14px] font-semibold tracking-[-0.01em] text-[#151412] hover:text-[#B83227] sm:text-[15px]"
                  >
                    {g.title}
                  </Link>
                  <p className="mt-0.5 text-[13px] font-medium text-[#4D4A46] tabular-nums">
                    {g.priceFormatted} COP
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
