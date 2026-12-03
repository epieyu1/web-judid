"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { RailGarment } from "@/content/rail-data";
import { useBag } from "./BagContext";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export function ProductDetailClient({ garment }: { garment: RailGarment }) {
  const { addItem, openBag } = useBag();
  const isRailItem = garment.images.front.includes("/rail/");
  const availableViews: ("front" | "side" | "back" | "wear")[] = isRailItem
    ? ["front", "side", "back"]
    : ["wear"];
  const [view, setView] = useState<"front" | "side" | "back" | "wear">(
    isRailItem ? "front" : "wear"
  );
  const [size, setSize] = useState<string>(
    garment.variants.find((v) => v.available)?.size ?? "M"
  );
  const [qty, setQty] = useState(1);

  const isAvailable =
    garment.variants.find((v) => v.size === size)?.available ?? true;

  const handleAdd = () => {
    addItem(garment, size, qty);
    openBag();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151412]">
      <SiteHeader />

      <main className="flex-1 px-5 pt-24 pb-24 sm:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-8 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C7770]">
            <Link href="/tienda" className="hover:text-[#151412]">
              ← Tienda
            </Link>
            <span>/</span>
            <span className="text-[#151412]">{garment.title}</span>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-3xl bg-[#F2EDE6] p-6">
                <Image
                  src={garment.images[view]}
                  alt={`${garment.title} (${view})`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 55vw, 94vw"
                  className={
                    view === "wear" ? "object-cover object-top" : "object-contain p-6"
                  }
                />
              </div>

              {availableViews.length > 1 && (
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {availableViews.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setView(v)}
                      className={`min-h-[42px] rounded-full font-mono text-[11px] uppercase transition-colors cursor-pointer ${
                        view === v
                          ? "bg-[#151412] text-[#FAF8F5] font-semibold"
                          : "bg-[#F2EDE6] text-[#4D4A46] hover:bg-[#E7D6C0]"
                      }`}
                    >
                      {v === "front" ? "Frente" : v === "side" ? "Lado" : "Espalda"}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7C7770]">
                {garment.category} · {garment.collectionName}
              </p>

              <h1 className="display-l mt-2">{garment.title}</h1>
              <p className="mt-2 font-mono text-[13px] text-[#4D4A46]">
                {garment.colorLabel}
              </p>

              <div className="mt-6 flex items-baseline gap-3">
                <b className="font-mono text-[26px] font-bold tabular-nums">
                  {garment.priceFormatted} COP
                </b>
                {garment.compareAtFormatted && (
                  <s className="font-mono text-[15px] text-[#7C7770]">
                    {garment.compareAtFormatted}
                  </s>
                )}
              </div>

              <p className="mt-5 text-[15px] leading-relaxed text-[#4D4A46]">
                {garment.blurb}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-[#F2EDE6] p-5 text-[13px]">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7C7770]">
                    Composición
                  </dt>
                  <dd className="mt-1 font-medium text-[#151412]">{garment.composition}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7C7770]">
                    Calce
                  </dt>
                  <dd className="mt-1 font-medium text-[#151412]">{garment.fit}</dd>
                </div>
              </dl>

              <div className="mt-7">
                <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C7770]">
                  <span>Talla</span>
                  <b className="text-[#151412]">{size}</b>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {garment.variants.map((v) => {
                    const active = size === v.size;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={!v.available}
                        onClick={() => setSize(v.size)}
                        className={`min-h-[44px] min-w-[52px] rounded-full px-4 font-mono text-[12px] transition-colors cursor-pointer ${
                          active
                            ? "bg-[#151412] text-[#FAF8F5] font-semibold"
                            : "bg-[#F2EDE6] text-[#151412] hover:bg-[#E7D6C0]"
                        } ${!v.available ? "opacity-35 line-through cursor-not-allowed" : ""}`}
                      >
                        {v.size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 flex items-center gap-3">
                <div className="inline-flex h-[48px] items-center rounded-full bg-[#F2EDE6] px-2">
                  <button
                    type="button"
                    aria-label="Disminuir cantidad"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex size-9 items-center justify-center text-[16px] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-mono text-[13px] font-semibold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Aumentar cantidad"
                    onClick={() => setQty((q) => Math.min(20, q + 1))}
                    className="flex size-9 items-center justify-center text-[16px] cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={handleAdd}
                  className="btn-primary flex-1 justify-between disabled:opacity-40"
                >
                  <span>{isAvailable ? "Añadir a la bolsa" : "Agotada"}</span>
                  <span className="font-mono text-[12px] tabular-nums">
                    {garment.priceFormatted}
                  </span>
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#151412]/8 pt-4 text-[12px] text-[#4D4A46]">
                <Link href="/bolsa" className="font-medium text-[#151412] hover:text-[#B83227]">
                  Ver mi bolsa →
                </Link>
                <Link href="/preguntas#tallas" className="hover:text-[#151412]">
                  Guía de tallas (cm)
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
