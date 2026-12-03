"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  RAIL_GARMENTS,
  SHOWCASE_PRODUCTS,
  type RailGarment,
} from "@/content/rail-data";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { useBag } from "@/components/store/BagContext";
import { CatalogProductCard } from "@/components/store/CatalogProductCard";

const ALL_PRODUCTS: RailGarment[] = [...SHOWCASE_PRODUCTS, ...RAIL_GARMENTS];

const CATEGORY_FILTERS = ["Todo", "Vestidos", "Conjuntos", "Tops"] as const;
type CategoryOption = (typeof CATEGORY_FILTERS)[number];

const LINE_FILTERS = [
  { id: "all", label: "Todas", count: ALL_PRODUCTS.length },
  { id: "taller", label: "Fotografía real", count: SHOWCASE_PRODUCTS.length },
  { id: "perchero", label: "Perchero 3D", count: RAIL_GARMENTS.length },
] as const;
type LineOption = (typeof LINE_FILTERS)[number]["id"];

function parseCategoryParam(raw: string | null): CategoryOption {
  if (!raw) return "Todo";
  const normalized = raw.trim().toLowerCase();
  if (normalized === "vestidos") return "Vestidos";
  if (normalized === "conjuntos") return "Conjuntos";
  if (normalized === "tops") return "Tops";
  return "Todo";
}

function TiendaContent() {
  const searchParams = useSearchParams();
  const initialCategory = parseCategoryParam(searchParams.get("categoria"));

  const [activeCategory, setActiveCategory] =
    useState<CategoryOption>(initialCategory);
  const [activeLine, setActiveLine] = useState<LineOption>("all");
  const [sortBy, setSortBy] = useState<"featured" | "asc" | "desc">("featured");

  const { addItem, buyNow, openCustomOrder, totalCount } = useBag();

  const filtered = useMemo(() => {
    const byLine =
      activeLine === "all"
        ? ALL_PRODUCTS
        : activeLine === "taller"
          ? SHOWCASE_PRODUCTS
          : RAIL_GARMENTS;

    const byCat =
      activeCategory === "Todo"
        ? byLine
        : byLine.filter((g) => g.category === activeCategory);

    return [...byCat].sort((a, b) => {
      if (sortBy === "asc") return a.priceAmount - b.priceAmount;
      if (sortBy === "desc") return b.priceAmount - a.priceAmount;
      return 0;
    });
  }, [activeCategory, activeLine, sortBy]);

  const handleOrder = (g: RailGarment) => {
    const preferredSize =
      g.variants.find((v) => v.available && v.size === "A medida")?.size ??
      g.variants.find((v) => v.available)?.size ??
      "A medida";
    buyNow(g, preferredSize, 1);
  };

  const handleAddToBag = (g: RailGarment) => {
    const preferredSize =
      g.variants.find((v) => v.available && v.size === "A medida")?.size ??
      g.variants.find((v) => v.available)?.size ??
      "A medida";
    addItem(g, preferredSize, 1);
  };

  return (
    <main className="flex-1 px-5 pt-24 pb-20 sm:px-8 sm:pt-28">
      <div className="mx-auto max-w-[1360px]">
        {/* Cabecera sobria de la tienda completa */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#151412]/8 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7C7770]">
              Tienda completa · Mingueo, Dibulla
            </p>
            <h1 className="font-display mt-1.5 text-[36px] font-normal leading-[1.06] tracking-[-0.015em] sm:text-[46px]">
              Todas las prendas
            </h1>
            <p className="mt-2 max-w-[54ch] text-[13.5px] leading-relaxed text-[#4D4A46]">
              Reunimos todas las piezas de fotografía real y del perchero
              interactivo. Cada diseño puede solicitarse en serie corta o sobre
              tus medidas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/bolsa"
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#151412]/16 bg-[#FFFFFF] px-4 text-[12px] font-medium text-[#151412] transition-colors hover:bg-[#EFEAE1]"
            >
              <span>Mi bolsa</span>
              <span className="rounded-full bg-[#151412] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[#FAF8F5] tabular-nums">
                {totalCount}
              </span>
            </Link>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7C7770] tabular-nums">
              {filtered.length} {filtered.length === 1 ? "pieza" : "piezas"}
            </span>
          </div>
        </div>

        {/* Filtros de categoría, línea y orden */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filtrar por categoría"
              className="no-scrollbar flex gap-1.5 overflow-x-auto"
            >
              {CATEGORY_FILTERS.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`min-h-[36px] shrink-0 rounded-full px-4 text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#151412] text-[#FAF8F5]"
                        : "bg-[#EFEAE1] text-[#4D4A46] hover:bg-[#E4DACB]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Filtrar por línea"
              className="inline-flex rounded-full bg-[#EFEAE1] p-1"
            >
              {LINE_FILTERS.map((line) => {
                const active = activeLine === line.id;
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => setActiveLine(line.id)}
                    className={`min-h-[30px] rounded-full px-3 text-[11.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#FFFFFF] text-[#151412] shadow-xs"
                        : "text-[#4D4A46] hover:text-[#151412]"
                    }`}
                  >
                    {line.label}
                  </button>
                );
              })}
            </div>

            <select
              aria-label="Ordenar productos"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "asc" | "desc")
              }
              className="min-h-[38px] rounded-full bg-[#FFFFFF] px-4 text-[12px] font-medium text-[#151412] shadow-xs outline-none ring-1 ring-[#151412]/8 focus:ring-[#151412]"
            >
              <option value="featured">Destacadas</option>
              <option value="asc">Menor precio</option>
              <option value="desc">Mayor precio</option>
            </select>
          </div>
        </div>

        {/* Cuadrícula de productos */}
        {filtered.length === 0 ? (
          <div className="mt-14 rounded-2xl bg-[#FFFFFF] px-6 py-12 text-center shadow-xs">
            <p className="font-display text-[24px] text-[#151412]">
              No hay prendas en esta combinación de filtros
            </p>
            <p className="mt-2 text-[13px] text-[#4D4A46]">
              Prueba otra categoría o consulta todo el catálogo disponible.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("Todo");
                setActiveLine("all");
              }}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-full bg-[#151412] px-5 text-[12px] font-medium text-[#FAF8F5] transition-colors hover:bg-[#B83227] cursor-pointer"
            >
              Ver todas las prendas ({ALL_PRODUCTS.length})
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {filtered.map((g) => (
              <CatalogProductCard
                key={g.id}
                garment={g}
                onOrder={handleOrder}
                onAddToBag={handleAddToBag}
              />
            ))}
          </div>
        )}

        {/* Cierre sobrio hacia confección a medida */}
        <section
          aria-label="Confección personalizada"
          className="mt-16 flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#EFEAE1] px-6 py-8 sm:flex-row sm:items-center sm:px-8"
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7770]">
              Taller · Serie corta &amp; a medida
            </p>
            <h2 className="font-display mt-1 text-[26px] leading-tight text-[#151412] sm:text-[30px]">
              ¿Buscas una silueta o largo personalizado?
            </h2>
            <p className="mt-1 text-[13px] text-[#4D4A46]">
              Confeccionamos sobre tus medidas exactas con acompañamiento
              directo de taller.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => openCustomOrder()}
              className="inline-flex min-h-[42px] items-center rounded-full bg-[#151412] px-5 text-[12.5px] font-medium text-[#FAF8F5] transition-colors hover:bg-[#B83227] cursor-pointer"
            >
              Solicitar a medida →
            </button>
            <Link
              href="/#perchero"
              className="inline-flex min-h-[42px] items-center rounded-full bg-[#FFFFFF] px-5 text-[12.5px] font-medium text-[#151412] transition-colors hover:bg-[#FAF8F5]"
            >
              Ver perchero 3D
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function TiendaPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151412]">
      <SiteHeader />
      <Suspense
        fallback={
          <main className="flex-1 px-5 pt-28 pb-20 sm:px-8">
            <div className="mx-auto max-w-[1360px] text-[13px] text-[#7C7770]">
              Cargando tienda…
            </div>
          </main>
        }
      >
        <TiendaContent />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
