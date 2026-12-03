"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SHOWCASE_PRODUCTS, type RailGarment } from "@/content/rail-data";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { useBag } from "@/components/store/BagContext";
import { CatalogProductCard } from "@/components/store/CatalogProductCard";

const FILTERS = ["Todo", "Vestidos", "Conjuntos"] as const;

export default function ColeccionPage() {
  const [activeCategory, setActiveCategory] = useState<string>("Todo");
  const [sortBy, setSortBy] = useState<"rail" | "asc" | "desc">("rail");
  const { addItem, buyNow } = useBag();

  const filtered = useMemo(() => {
    const byCat =
      activeCategory === "Todo"
        ? SHOWCASE_PRODUCTS
        : SHOWCASE_PRODUCTS.filter((g) => g.category === activeCategory);

    return [...byCat].sort((a, b) => {
      if (sortBy === "asc") return a.priceAmount - b.priceAmount;
      if (sortBy === "desc") return b.priceAmount - a.priceAmount;
      return 0;
    });
  }, [activeCategory, sortBy]);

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
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151412]">
      <SiteHeader />

      <main className="flex-1 px-5 pt-24 pb-20 sm:px-8 sm:pt-28">
        <div className="mx-auto max-w-[1360px]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#151412]/8 pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7C7770]">
                Catálogo · Mingueo, Dibulla
              </p>
              <h1 className="font-display mt-1.5 text-[36px] font-normal leading-[1.06] tracking-[-0.015em] sm:text-[44px]">
                Colección activa
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/#perchero" className="btn-secondary min-h-[38px] text-[12px]">
                ← Volver al perchero
              </Link>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7C7770]">
                {filtered.length} {filtered.length === 1 ? "pieza" : "piezas"}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              {FILTERS.map((cat) => {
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

            <select
              aria-label="Ordenar catálogo"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "rail" | "asc" | "desc")}
              className="min-h-[38px] self-start rounded-full bg-[#FFFFFF] px-4 text-[12px] font-medium text-[#151412] shadow-xs outline-none sm:self-auto"
            >
              <option value="rail">Orden de colección</option>
              <option value="asc">Menor precio</option>
              <option value="desc">Mayor precio</option>
            </select>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {filtered.map((g) => (
              <CatalogProductCard
                key={g.id}
                garment={g}
                onOrder={handleOrder}
                onAddToBag={handleAddToBag}
              />
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
