"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useBag } from "./BagContext";

const PAYMENT_OPTIONS = [
  "Nequi",
  "Daviplata",
  "Transferencia Bancolombia",
  "Tarjeta débito / crédito",
  "Pago en taller (Mingueo)",
] as const;

export function BagDrawer() {
  const {
    items,
    totalCount,
    subtotalCop,
    isOpen,
    startInCheckout,
    toastMessage,
    openBag,
    closeBag,
    openCustomOrder,
    updateQuantity,
    removeItem,
    buildWhatsAppOrderUrl,
  } = useBag();

  const [step, setStep] = useState<"bag" | "checkout">("bag");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Mingueo, La Guajira");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_OPTIONS[0]);
  const [notes, setNotes] = useState("");
  const [orderSent, setOrderSent] = useState(false);

  const activeStep = items.length === 0 ? "bag" : step;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBag();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeBag]);

  const effectiveStep =
    isOpen && startInCheckout && items.length > 0 && step === "bag"
      ? "checkout"
      : activeStep;

  const canSubmit = fullName.trim().length >= 2 && city.trim().length >= 2;

  const handleClose = () => {
    setStep("bag");
    setOrderSent(false);
    closeBag();
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || items.length === 0) return;
    const url = buildWhatsAppOrderUrl({
      fullName,
      phone,
      city,
      address,
      paymentMethod,
      notes,
    });
    setOrderSent(true);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      {toastMessage && !isOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-4 z-50 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-20 sm:-translate-x-1/2"
        >
          <div className="mx-auto flex max-w-[440px] items-center justify-between gap-3 rounded-xl bg-[#151412] px-4 py-2.5 text-[12px] text-[#FAF8F5] shadow-xl sm:rounded-full sm:px-5">
            <span className="truncate">{toastMessage}</span>
            <button
              type="button"
              onClick={openBag}
              className="shrink-0 whitespace-nowrap rounded-full bg-[#FAF8F5] px-3 py-1 text-[11px] font-semibold text-[#151412] cursor-pointer"
            >
              Ver bolsa ({totalCount})
            </button>
          </div>
        </div>
      )}

      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isOpen}
      >
        <div
          className="absolute inset-0 bg-[#151412]/42 backdrop-blur-[2px]"
          onClick={handleClose}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Bolsa de compras y pedido"
          className={`absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col justify-between bg-[#FAF8F5] text-[#151412] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Cabecera del drawer */}
          <div className="border-b border-[#151412]/10 bg-[#FFFFFF] px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {effectiveStep === "checkout" && (
                  <button
                    type="button"
                    onClick={() => {
                      setStep("bag");
                      setOrderSent(false);
                    }}
                    aria-label="Volver a la bolsa"
                    className="flex size-8 items-center justify-center rounded-full bg-[#F2EDE6] text-[13px] text-[#151412] hover:bg-[#E7D6C0] cursor-pointer"
                  >
                    ←
                  </button>
                )}
                <h2 className="font-display text-[25px] leading-none tracking-[-0.02em]">
                  {effectiveStep === "checkout" ? (
                    <>
                      Completar <em className="italic">pedido</em>
                    </>
                  ) : (
                    <>
                      Tu <em className="italic">Bolsa</em>
                    </>
                  )}
                </h2>
                <span className="rounded-full bg-[#F2EDE6] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#151412] tabular-nums">
                  {totalCount}
                </span>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Cerrar bolsa"
                className="flex size-9 items-center justify-center rounded-full bg-[#F2EDE6] text-[13px] text-[#151412] hover:bg-[#E7D6C0] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {items.length > 0 && (
              <div className="mt-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
                <span
                  className={
                    effectiveStep === "bag"
                      ? "font-semibold text-[#151412]"
                      : "text-[#7C7770]"
                  }
                >
                  01. Bolsa
                </span>
                <span className="text-[#7C7770]">/</span>
                <span
                  className={
                    effectiveStep === "checkout"
                      ? "font-semibold text-[#B83227]"
                      : "text-[#7C7770]"
                  }
                >
                  02. Datos del pedido
                </span>
              </div>
            )}
          </div>

          {/* Cuerpo del drawer */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7C7770]">
                  Bolsa vacía
                </p>
                <p className="mt-2 max-w-[26ch] font-display text-[24px] leading-tight tracking-[-0.02em]">
                  Elige una prenda del catálogo o solicita un diseño a tu medida.
                </p>
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href="/tienda"
                    onClick={handleClose}
                    className="btn-primary"
                  >
                    Ir a la tienda
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      openCustomOrder();
                    }}
                    className="btn-secondary"
                  >
                    Pedir a medida
                  </button>
                </div>
              </div>
            ) : effectiveStep === "bag" ? (
              <ul className="space-y-3.5">
                {items.map((line) => {
                  const isRailAsset = line.garment.images.front.includes("/rail/");
                  return (
                    <li
                      key={line.lineId}
                      className="flex gap-3.5 rounded-2xl bg-[#FFFFFF] p-3 shadow-xs"
                    >
                      <div className="relative h-24 w-18 flex-none overflow-hidden rounded-xl bg-[#F2EDE6]">
                        <Image
                          src={
                            isRailAsset
                              ? line.garment.images.front
                              : line.garment.images.wear
                          }
                          alt={line.garment.title}
                          fill
                          sizes="80px"
                          className={
                            isRailAsset
                              ? "object-contain p-1.5"
                              : "object-cover object-top"
                          }
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/coleccion/${line.garment.slug}`}
                              onClick={handleClose}
                              className="font-display text-[17px] leading-tight tracking-[-0.015em] hover:text-[#B83227]"
                            >
                              {line.garment.title}
                            </Link>
                            <p className="mt-0.5 font-mono text-[11px] text-[#7C7770]">
                              {line.garment.colorLabel} · Talla {line.size}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(line.lineId)}
                            aria-label={`Quitar ${line.garment.title}`}
                            className="text-[11px] font-medium text-[#7C7770] hover:text-[#B83227] cursor-pointer"
                          >
                            Quitar
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full bg-[#F2EDE6] px-1">
                            <button
                              type="button"
                              onClick={() => updateQuantity(line.lineId, -1)}
                              aria-label="Disminuir cantidad"
                              className="flex size-8 items-center justify-center text-[13px] cursor-pointer"
                            >
                              −
                            </button>
                            <span className="px-2 font-mono text-[12px] font-semibold tabular-nums">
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

                          <span className="font-mono text-[13px] font-semibold tabular-nums">
                            $
                            {(
                              line.garment.priceAmount * line.quantity
                            ).toLocaleString("es-CO")}{" "}
                            COP
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <form
                id="judith-checkout-form"
                onSubmit={handleCheckoutSubmit}
                className="space-y-4"
              >
                <div className="rounded-2xl bg-[#FFFFFF] p-4 shadow-xs">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7C7770]">
                    Resumen ({totalCount} {totalCount === 1 ? "prenda" : "prendas"})
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[12.5px] text-[#4D4A46]">
                    {items.map((line) => (
                      <li
                        key={line.lineId}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="truncate">
                          {line.quantity}× {line.garment.title} ({line.size})
                        </span>
                        <span className="shrink-0 font-mono text-[#151412] tabular-nums">
                          $
                          {(
                            line.garment.priceAmount * line.quantity
                          ).toLocaleString("es-CO")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ej: Laura Martínez"
                    className="mt-1.5 w-full rounded-xl bg-[#FFFFFF] px-3.5 py-2.5 text-[13.5px] text-[#151412] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                      WhatsApp / Teléfono
                    </label>
                    <input
                      type="tel"
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ej: 300 123 4567"
                      className="mt-1.5 w-full rounded-xl bg-[#FFFFFF] px-3.5 py-2.5 text-[13.5px] text-[#151412] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                      Ciudad *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Ej: Riohacha / Santa Marta"
                      className="mt-1.5 w-full rounded-xl bg-[#FFFFFF] px-3.5 py-2.5 text-[13.5px] text-[#151412] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                    Dirección o retiro en taller
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Ej: Retiro en boutique Mingueo o dirección"
                    className="mt-1.5 w-full rounded-xl bg-[#FFFFFF] px-3.5 py-2.5 text-[13.5px] text-[#151412] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                    Medio de pago preferido
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const active = paymentMethod === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setPaymentMethod(opt)}
                          className={`rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors cursor-pointer ${
                            active
                              ? "bg-[#151412] text-[#FAF8F5]"
                              : "bg-[#FFFFFF] text-[#4D4A46] shadow-xs hover:bg-[#F2EDE6]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                    Notas o medidas (opcional)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={350}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ej: Estatura 1.65 m, entalle de cintura o fecha del evento..."
                    className="mt-1.5 w-full rounded-xl bg-[#FFFFFF] px-3.5 py-2.5 text-[13px] text-[#151412] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
                  />
                </div>

                {orderSent && (
                  <p className="rounded-xl bg-[#F2EDE6] px-3.5 py-2.5 text-[12px] text-[#151412]">
                    Se abrió WhatsApp con el resumen completo de tu pedido. Si
                    no se abrió automáticamente, pulsa nuevamente el botón
                    inferior.
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Pie con acción directa de venta */}
          {items.length > 0 && (
            <div className="border-t border-[#151412]/10 bg-[#FFFFFF] px-6 py-4">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C7770]">
                  Total estimado
                </span>
                <span className="font-mono text-[19px] font-semibold text-[#151412] tabular-nums">
                  ${subtotalCop.toLocaleString("es-CO")} COP
                </span>
              </div>

              {effectiveStep === "bag" ? (
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setStep("checkout")}
                    className="flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#151412] px-6 text-[13px] font-semibold text-[#FAF8F5] transition-colors hover:bg-[#B83227] cursor-pointer"
                  >
                    Finalizar pedido →
                  </button>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <Link
                      href="/bolsa"
                      onClick={handleClose}
                      className="text-[12px] font-semibold text-[#151412] hover:text-[#B83227]"
                    >
                      Ir a la página del carrito →
                    </Link>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="text-[12px] font-medium text-[#4D4A46] hover:text-[#151412] cursor-pointer"
                    >
                      Seguir viendo
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="submit"
                    form="judith-checkout-form"
                    disabled={!canSubmit}
                    className={`flex min-h-[46px] w-full items-center justify-center rounded-full px-6 text-[13px] font-semibold transition-colors ${
                      canSubmit
                        ? "bg-[#151412] text-[#FAF8F5] hover:bg-[#B83227] cursor-pointer"
                        : "bg-[#151412]/35 text-[#FAF8F5]/80 cursor-not-allowed"
                    }`}
                  >
                    Enviar pedido por WhatsApp →
                  </button>
                  <p className="text-center font-mono text-[10px] text-[#7C7770]">
                    Atención directa · Confirmas disponibilidad y pago con taller
                  </p>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
