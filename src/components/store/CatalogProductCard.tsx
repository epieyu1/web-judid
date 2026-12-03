"use client";

import Image from "next/image";
import Link from "next/link";
import type { RailGarment } from "@/content/rail-data";

type Props = {
  garment: RailGarment;
  onOrder: (garment: RailGarment) => void;
  onAddToBag: (garment: RailGarment) => void;
};

export function CatalogProductCard({ garment, onOrder, onAddToBag }: Props) {
  const isRailAsset = garment.images.front.includes("/rail/");

  return (
    <article className="group flex flex-col">
      {/* Fotografía limpia: solo fotos reales o recortes del perchero (cero imágenes IA) */}
      <Link
        href={`/coleccion/${garment.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#EFEAE1]"
      >
        <Image
          src={isRailAsset ? garment.images.front : garment.images.wear}
          alt={`${garment.title} — ${garment.colorLabel}`}
          fill
          sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 46vw"
          className={
            isRailAsset
              ? "object-contain p-4 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              : "object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          }
        />
      </Link>

      {/* Pie sobrio minimalista: título + precio + icono añadir a bolsa + botón Pedir */}
      <div className="mt-3 flex flex-col gap-2">
        <Link
          href={`/coleccion/${garment.slug}`}
          className="block truncate text-[13px] font-medium tracking-[-0.005em] text-[#151412] transition-colors hover:text-[#7C7770]"
        >
          {garment.title}
        </Link>

        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[12.5px] font-normal text-[#4D4A46] tabular-nums sm:text-[13px]">
            {garment.priceFormatted}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAddToBag(garment)}
              aria-label={`Añadir ${garment.title} a la bolsa`}
              title="Añadir a la bolsa"
              className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-[#151412]/16 bg-transparent text-[#151412] transition-colors hover:border-[#151412] hover:bg-[#EFEAE1] cursor-pointer"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 8h12l1 12H5L6 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => onOrder(garment)}
              className="inline-flex min-h-[30px] shrink-0 items-center justify-center rounded-full bg-[#151412] px-3 text-[11px] font-medium tracking-[0.03em] text-[#FAF8F5] transition-colors hover:bg-[#B83227] cursor-pointer"
            >
              Pedir
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
