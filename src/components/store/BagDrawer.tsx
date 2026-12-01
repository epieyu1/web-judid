"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useBag } from "./BagContext";

export function BagDrawer() {
  const {
    items,
    totalCount,
    subtotalCop,
    freeShippingThresholdCop,
    isOpen,
    toastMessage,
    openBag,
    closeBag,
    updateQuantity,
    removeItem,
    buildWhatsAppOrderUrl,
  } = useBag();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBag();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeBag]);

  const remaining = Math.max(0, freeShippingThresholdCop - subtotalCop);
  const progressRatio = Math.min(1, subtotalCop / freeShippingThresholdCop);

  return (
    <>
      {toastMessage && !isOpen && (
        <div role="status" aria-live="polite" className="fixed left-1/2 top-20 z-50 -translate-x-1/2">
          <div className="flex items-center gap-4 rounded-full bg-[#111113] px-5 py-2.5 text-[12px] text-white shadow-xl">
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={openBag}
              className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#111113] cursor-pointer"
            >
              Ver bolsa ({totalCount})
            </button>
          </div>
        </div>
      )}

      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isOpen}
      >
        <div className="absolute inset-0 bg-[#111113]/35" onClick={closeBag} />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Tu bolsa de compras"
          className={`absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col justify-between bg-[#FFFFFF] text-[#111113] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div>
            <div className="flex items-center justify-between px-6 py-5">
              <div className="flex items-baseline gap-2.5">
                <h2 className="font-display text-[24px] font-bold tracking-[-0.03em]">
                  Tu Bolsa
                </h2>
                <span className="rounded-full bg-[#F7F7F8] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#111113]">
                  {totalCount}
                </span>
              </div>
              <button
                type="button"
                onClick={closeBag}
                aria-label="Cerrar bolsa"
                className="flex size-10 items-center justify-center rounded-full bg-[#F7F7F8] text-[13px] hover:bg-[#EFEFF1] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-[#F7F7F8] px-6 py-3.5">
              <p className="text-[12px] text-[#4A4C52]">
                {remaining > 0 ? (
                  <>
                    Te faltan{" "}
                    <b className="font-mono text-[#111113]">
                      ${remaining.toLocaleString("es-CO")} COP
                    </b>{" "}
                    para envío nacional gratis
                  </>
                ) : (
                  <b className="text-[#111113]">Envío nacional gratis incluido</b>
                )}
              </p>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#111113]/10">
                <div
                  className="h-full origin-left bg-[#111113] transition-transform duration-500"
                  style={{ transform: `scaleX(${progressRatio})` }}
                />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A7D85]">
                  Bolsa vacía
                </p>
                <p className="mt-2 max-w-[26ch] font-display text-[20px] font-bold tracking-[-0.02em]">
                  Selecciona una prenda del perchero para comenzar.
                </p>
                <button
                  type="button"
                  onClick={closeBag}
                  className="btn-primary mt-6"
                >
                  Explorar perchero
                </button>
              </div>
            ) : (
              <ul className="space-y-4">
                {items.map((line) => (
                  <li key={line.lineId} className="flex gap-4 rounded-2xl bg-[#F7F7F8] p-3">
                    <div className="relative h-24 w-18 flex-none overflow-hidden rounded-xl bg-white">
                      <Image
                        src={line.garment.images.front}
                        alt={line.garment.title}
                        fill
                        sizes="80px"
                        className="object-contain p-1.5"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/coleccion/${line.garment.slug}`}
                            onClick={closeBag}
                            className="font-display text-[15px] font-bold tracking-[-0.02em] hover:underline"
                          >
                            {line.garment.title}
                          </Link>
                          <p className="font-mono text-[11px] text-[#7A7D85]">
                            {line.garment.colorLabel} · Talla {line.size}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(line.lineId)}
                          aria-label={`Quitar ${line.garment.title}`}
                          className="text-[11px] font-medium text-[#7A7D85] hover:text-[#111113] cursor-pointer"
                        >
                          Quitar
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full bg-white px-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(line.lineId, -1)}
                            aria-label="Disminuir cantidad"
                            className="flex size-8 items-center justify-center text-[13px] cursor-pointer"
                          >
                            −
                          </button>
                          <span className="px-2 font-mono text-[12px] font-semibold">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(line.lineId, 1)}
                            aria-label="Aumentar cantidad"
                            className="flex size-8 items-center justify-center text-[13px] cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <span className="font-mono text-[13px] font-semibold">
                          ${(line.garment.priceAmount * line.quantity).toLocaleString("es-CO")} COP
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-[#F7F7F8] px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7D85]">
                Subtotal
              </span>
              <b className="font-mono text-[19px] font-bold tracking-[-0.02em]">
                ${subtotalCop.toLocaleString("es-CO")} COP
              </b>
            </div>

            <a
              href={buildWhatsAppOrderUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn-primary mt-4 w-full justify-between ${
                items.length === 0 ? "opacity-40 pointer-events-none" : ""
              }`}
            >
              <span>Finalizar pedido por WhatsApp</span>
              <span>↗</span>
            </a>

            <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7D85]">
              Mingueo, Dibulla · Pago contra entrega disponible
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
