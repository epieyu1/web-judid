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
  const [view, setView] = useState<"front" | "side" | "back" | "wear">("front");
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
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#111113]">
      <SiteHeader />

      <main className="flex-1 px-5 pt-24 pb-24 sm:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-8 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7D85]">
            <Link href="/coleccion" className="hover:text-[#111113]">
              ← Catálogo
            </Link>
            <span>/</span>
            <span className="text-[#111113]">{garment.title}</span>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-3xl bg-[#F7F7F8] p-6">
                <Image
                  src={garment.images[view]}
                  alt={`${garment.title} (${view})`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 55vw, 94vw"
                  className={view === "wear" ? "object-cover" : "object-contain p-6"}
                />
              </div>

              <div className="mt-4 grid grid-cols-4 gap-3">
                {(["front", "side", "back", "wear"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setView(v)}
                    className={`min-h-[42px] rounded-full font-mono text-[11px] uppercase transition-colors cursor-pointer ${
                      view === v
                        ? "bg-[#111113] text-white font-semibold"
                        : "bg-[#F7F7F8] text-[#4A4C52] hover:bg-[#EFEFF1]"
                    }`}
                  >
                    {v === "front" ? "Frente" : v === "side" ? "Lado" : v === "back" ? "Espalda" : "Puesta"}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A7D85]">
                Pieza {garment.indexLabel} / 09 · {garment.collectionName}
              </p>

              <h1 className="display-l mt-2">{garment.title}</h1>
              <p className="mt-2 font-mono text-[13px] text-[#4A4C52]">
                {garment.colorLabel}
              </p>

              <div className="mt-6 flex items-baseline gap-3">
                <b className="font-mono text-[26px] font-bold">
                  {garment.priceFormatted} COP
                </b>
                {garment.compareAtFormatted && (
                  <s className="font-mono text-[15px] text-[#7A7D85]">
                    {garment.compareAtFormatted}
                  </s>
                )}
              </div>

              <p className="mt-5 text-[15px] leading-relaxed text-[#4A4C52]">
                {garment.blurb}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-[#F7F7F8] p-5 text-[13px]">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A7D85]">
                    Composición
                  </dt>
                  <dd className="mt-1 font-medium text-[#111113]">{garment.composition}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A7D85]">
                    Calce
                  </dt>
                  <dd className="mt-1 font-medium text-[#111113]">{garment.fit}</dd>
                </div>
              </dl>

              <div className="mt-7">
                <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7D85]">
                  <span>Talla</span>
                  <b className="text-[#111113]">{size}</b>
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
                            ? "bg-[#111113] text-white font-semibold"
                            : "bg-[#F7F7F8] text-[#111113] hover:bg-[#EFEFF1]"
                        } ${!v.available ? "opacity-35 line-through cursor-not-allowed" : ""}`}
                      >
                        {v.size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 flex items-center gap-3">
                <div className="inline-flex h-[48px] items-center rounded-full bg-[#F7F7F8] px-2">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex size-9 items-center justify-center text-[16px] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-mono text-[13px] font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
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
                  <span className="font-mono text-[12px]">{garment.priceFormatted}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
