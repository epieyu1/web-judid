"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { RAIL_GARMENTS, type RailGarment } from "@/content/rail-data";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { useBag } from "@/components/store/BagContext";

const FILTERS = ["Todo", "Vestidos", "Conjuntos", "Tops"] as const;

export default function ColeccionPage() {
  const [activeCategory, setActiveCategory] = useState<string>("Todo");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"rail" | "asc" | "desc">("rail");
  const { addItem, openBag } = useBag();

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const byCat =
      activeCategory === "Todo"
        ? RAIL_GARMENTS
        : RAIL_GARMENTS.filter((g) => g.category === activeCategory);

    const bySearch = q
      ? byCat.filter(
          (g) =>
            g.title.toLowerCase().includes(q) ||
            g.colorLabel.toLowerCase().includes(q) ||
            g.collectionName.toLowerCase().includes(q) ||
            g.category.toLowerCase().includes(q)
        )
      : byCat;

    return [...bySearch].sort((a, b) => {
      if (sortBy === "asc") return a.priceAmount - b.priceAmount;
      if (sortBy === "desc") return b.priceAmount - a.priceAmount;
      return 0;
    });
  }, [activeCategory, searchQuery, sortBy]);

  const handleQuickAdd = (g: RailGarment) => {
    const firstAvail = g.variants.find((v) => v.available)?.size ?? "M";
    addItem(g, firstAvail, 1);
    openBag();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151412]">
      <SiteHeader />

      <main className="flex-1 px-5 pt-24 pb-20 sm:px-10 sm:pt-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-4 pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow">
                <span className="inline-block size-1.5 rounded-full bg-[#B83227]" aria-hidden="true" />
                Catálogo · Mingueo, Dibulla
              </p>
              <h1 className="display-l mt-1.5">Colección activa</h1>
            </div>

            <div className="flex items-center justify-between gap-4">
              <Link href="/#perchero" className="btn-secondary">
                ← Perchero
              </Link>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7C7770]">
                {filtered.length} {filtered.length === 1 ? "pieza" : "piezas"}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-[420px]">
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#7C7770]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar vestidos, blusas o colores..."
                aria-label="Buscar prendas"
                className="min-h-[44px] w-full rounded-full bg-[#FFFFFF] pl-11 pr-4 text-[13.5px] text-[#151412] placeholder:text-[#7C7770] shadow-xs outline-none focus:ring-2 focus:ring-[#151412]/20"
              />
            </div>

            <select
              aria-label="Ordenar catálogo"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "rail" | "asc" | "desc")}
              className="min-h-[44px] rounded-full bg-[#FFFFFF] px-4 text-[12.5px] font-medium text-[#151412] shadow-xs outline-none"
            >
              <option value="rail">Orden del perchero</option>
              <option value="asc">Menor precio</option>
              <option value="desc">Mayor precio</option>
            </select>
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-6">
            {FILTERS.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-[38px] shrink-0 rounded-full px-4 text-[12.5px] font-semibold transition-colors cursor-pointer ${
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

          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-[#FFFFFF] p-10 text-center shadow-xs">
              <p className="text-[15px] font-medium text-[#151412]">
                No encontramos prendas con ese filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("Todo");
                  setSearchQuery("");
                }}
                className="btn-primary mt-4"
              >
                Ver todas las prendas
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-3">
              {filtered.map((g) => (
                <article key={g.id} className="group relative z-10 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-20 hover:-translate-y-2.5 hover:scale-[1.03]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-xs transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:shadow-[0_24px_42px_-12px_rgba(21,20,18,0.22)] group-hover:ring-1 group-hover:ring-[#151412]/12 sm:rounded-3xl">
                    <Link href={`/coleccion/${g.slug}`} className="block h-full w-full">
                      <Image
                        src={g.images.wear}
                        alt={`${g.title} — ${g.colorLabel}`}
                        fill
                        sizes="(min-width: 1024px) 30vw, 46vw"
                        className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                      />
                    </Link>

                    <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#FFFFFF]/92 px-2.5 py-0.5 font-mono text-[9.5px] font-medium text-[#151412] sm:bottom-3 sm:left-3">
                      {g.category}
                    </span>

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
                      className="block truncate text-[14px] font-semibold tracking-[-0.01em] text-[#151412] hover:text-[#B83227] sm:text-[16px]"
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
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
