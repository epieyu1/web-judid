"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { useBag } from "@/components/store/BagContext";
import { CatalogProductCard } from "@/components/store/CatalogProductCard";
import { SHOWCASE_PRODUCTS, type RailGarment } from "@/content/rail-data";

const PAYMENT_OPTIONS = [
  "Nequi",
  "Daviplata",
  "Transferencia Bancolombia",
  "Tarjeta débito / crédito",
  "Pago en taller (Mingueo)",
] as const;

export default function BolsaPage() {
  const {
    items,
    totalCount,
    subtotalCop,
    addItem,
    buyNow,
    updateQuantity,
    removeItem,
    clearBag,
    openCustomOrder,
    buildWhatsAppOrderUrl,
  } = useBag();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Mingueo, La Guajira");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_OPTIONS[0]);
  const [notes, setNotes] = useState("");
  const [orderSent, setOrderSent] = useState(false);

  const canSubmit =
    items.length > 0 && fullName.trim().length >= 2 && city.trim().length >= 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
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

  const handleQuickAdd = (g: RailGarment) => {
    const preferredSize =
      g.variants.find((v) => v.available && v.size === "A medida")?.size ??
      g.variants.find((v) => v.available)?.size ??
      "A medida";
    addItem(g, preferredSize, 1);
  };

  const handleQuickOrder = (g: RailGarment) => {
    const preferredSize =
      g.variants.find((v) => v.available && v.size === "A medida")?.size ??
      g.variants.find((v) => v.available)?.size ??
      "A medida";
    buyNow(g, preferredSize, 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151412]">
      <SiteHeader />

      <main className="flex-1 px-5 pt-24 pb-20 sm:px-8 sm:pt-28">
        <div className="mx-auto max-w-[1360px]">
          {/* Cabecera */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#151412]/8 pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7C7770]">
                Carrito · Judith Buti
              </p>
              <h1 className="font-display mt-1.5 text-[36px] font-normal leading-[1.06] tracking-[-0.015em] sm:text-[46px]">
                Tu bolsa de compras
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/tienda"
                className="inline-flex min-h-[38px] items-center rounded-full bg-[#EFEAE1] px-4 text-[12px] font-medium text-[#151412] transition-colors hover:bg-[#E4DACB]"
              >
                ← Seguir comprando
              </Link>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearBag();
                    setOrderSent(false);
                  }}
                  className="text-[12px] font-medium text-[#7C7770] transition-colors hover:text-[#B83227] cursor-pointer"
                >
                  Vaciar bolsa
                </button>
              )}
            </div>
          </div>

          {items.length === 0 ? (
            <div className="mt-10">
              <div className="rounded-2xl bg-[#FFFFFF] px-6 py-12 text-center shadow-xs sm:py-16">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7C7770]">
                  Bolsa vacía
                </p>
                <h2 className="font-display mt-2 text-[28px] leading-tight text-[#151412] sm:text-[34px]">
                  Aún no has agregado prendas a tu bolsa
                </h2>
                <p className="mx-auto mt-2.5 max-w-[46ch] text-[13.5px] leading-relaxed text-[#4D4A46]">
                  Explora las 18 prendas disponibles en la tienda o solicita una
                  confección personalizada sobre tus medidas.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/tienda"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#151412] px-6 text-[12.5px] font-semibold text-[#FAF8F5] transition-colors hover:bg-[#B83227]"
                  >
                    Ir a la tienda →
                  </Link>
                  <button
                    type="button"
                    onClick={() => openCustomOrder()}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#EFEAE1] px-6 text-[12.5px] font-medium text-[#151412] transition-colors hover:bg-[#E4DACB] cursor-pointer"
                  >
                    Encargar a medida
                  </button>
                </div>
              </div>

              {/* Sugerencias reales cuando la bolsa está vacía */}
              <section aria-label="Piezas recomendadas" className="mt-14">
                <div className="flex items-end justify-between border-b border-[#151412]/8 pb-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7770]">
                      Selección de taller
                    </p>
                    <h2 className="font-display mt-1 text-[26px] leading-tight text-[#151412] sm:text-[30px]">
                      Piezas disponibles ahora
                    </h2>
                  </div>
                  <Link
                    href="/tienda"
                    className="text-[12.5px] font-semibold text-[#151412] hover:text-[#B83227]"
                  >
                    Ver todas →
                  </Link>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 lg:gap-x-6">
                  {SHOWCASE_PRODUCTS.slice(0, 4).map((g) => (
                    <CatalogProductCard
                      key={g.id}
                      garment={g}
                      onOrder={handleQuickOrder}
                      onAddToBag={handleQuickAdd}
                    />
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {/* Columna izquierda: listado completo de prendas */}
              <div className="lg:col-span-7">
                <div className="mb-3 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7C7770]">
                  <span>
                    {totalCount} {totalCount === 1 ? "prenda" : "prendas"} en tu
                    bolsa
                  </span>
                  <span>Entalle en taller incluido</span>
                </div>

                <ul className="space-y-3.5">
                  {items.map((line) => {
                    const isRailAsset =
                      line.garment.images.front.includes("/rail/");
                    return (
                      <li
                        key={line.lineId}
                        className="flex gap-4 rounded-2xl bg-[#FFFFFF] p-4 shadow-xs"
                      >
                        <Link
                          href={`/coleccion/${line.garment.slug}`}
                          className="relative h-28 w-22 flex-none overflow-hidden rounded-xl bg-[#EFEAE1] sm:h-32 sm:w-24"
                        >
                          <Image
                            src={
                              isRailAsset
                                ? line.garment.images.front
                                : line.garment.images.wear
                            }
                            alt={line.garment.title}
                            fill
                            sizes="100px"
                            className={
                              isRailAsset
                                ? "object-contain p-2"
                                : "object-cover object-top"
                            }
                          />
                        </Link>

                        <div className="flex flex-1 flex-col justify-between min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <Link
                                href={`/coleccion/${line.garment.slug}`}
                                className="font-display block truncate text-[20px] leading-tight tracking-[-0.015em] text-[#151412] hover:text-[#B83227]"
                              >
                                {line.garment.title}
                              </Link>
                              <p className="mt-1 font-mono text-[11px] text-[#7C7770]">
                                {line.garment.colorLabel} · Talla {line.size}
                              </p>
                              <p className="mt-0.5 text-[12px] text-[#4D4A46]">
                                Valor unitario: {line.garment.priceFormatted} COP
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(line.lineId)}
                              aria-label={`Quitar ${line.garment.title} de la bolsa`}
                              className="shrink-0 text-[11.5px] font-medium text-[#7C7770] transition-colors hover:text-[#B83227] cursor-pointer"
                            >
                              Quitar
                            </button>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-full bg-[#EFEAE1] px-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(line.lineId, -1)}
                                aria-label={`Disminuir cantidad de ${line.garment.title}`}
                                className="flex size-8 items-center justify-center text-[14px] text-[#151412] cursor-pointer"
                              >
                                −
                              </button>
                              <span className="px-2.5 font-mono text-[12.5px] font-semibold tabular-nums">
                                {line.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(line.lineId, 1)}
                                aria-label={`Aumentar cantidad de ${line.garment.title}`}
                                className="flex size-8 items-center justify-center text-[14px] text-[#151412] cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            <span className="font-mono text-[14px] font-semibold text-[#151412] tabular-nums">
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

                {/* Bloque preparado para pasarela Bold (Próxima fase — sin recopilar tarjetas en demo) */}
                <div className="mt-6 rounded-2xl border border-[#151412]/10 bg-[#FFFFFF] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-7 items-center rounded-md bg-[#121E6C] px-2.5 text-[11px] font-bold tracking-[0.04em] text-white">
                        BOLD
                      </span>
                      <h2 className="text-[13.5px] font-semibold text-[#151412]">
                        Pago en línea con Bold
                      </h2>
                    </div>
                    <span className="rounded-full bg-[#EFEAE1] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#4D4A46]">
                      Próximamente · Demo
                    </span>
                  </div>
                  <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#4D4A46]">
                    En la fase de producción habilitaremos el botón de pago
                    seguro de <strong>Bold</strong> (tarjetas Visa/Mastercard,
                    PSE, Nequi y Botón Bancolombia). En esta versión demo no se
                    solicitan datos bancarios ni de tarjeta; confirmas tu pedido
                    directamente con el taller por WhatsApp.
                  </p>
                </div>
              </div>

              {/* Columna derecha: resumen y confirmación de pedido */}
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <div className="rounded-2xl bg-[#FFFFFF] p-6 shadow-xs sm:p-7">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7770]">
                    Resumen del pedido
                  </p>
                  <h2 className="font-display mt-1 text-[28px] leading-none text-[#151412]">
                    Confirmar solicitud
                  </h2>

                  <dl className="mt-5 space-y-2.5 border-y border-[#151412]/8 py-4 text-[13px]">
                    <div className="flex items-center justify-between text-[#4D4A46]">
                      <dt>
                        Prendas ({totalCount})
                      </dt>
                      <dd className="font-mono text-[#151412] tabular-nums">
                        ${subtotalCop.toLocaleString("es-CO")} COP
                      </dd>
                    </div>
                    <div className="flex items-center justify-between text-[#4D4A46]">
                      <dt>Ajuste / entalle en taller</dt>
                      <dd className="text-[12px] font-medium text-[#151412]">
                        Incluido
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between pt-2 text-[#151412]">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C7770]">
                        Total estimado
                      </dt>
                      <dd className="font-mono text-[20px] font-semibold tabular-nums">
                        ${subtotalCop.toLocaleString("es-CO")} COP
                      </dd>
                    </div>
                  </dl>

                  <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="bolsa-name"
                        className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]"
                      >
                        Nombre completo *
                      </label>
                      <input
                        id="bolsa-name"
                        type="text"
                        required
                        maxLength={100}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ej: Laura Martínez"
                        className="mt-1.5 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#151412] outline-none ring-1 ring-[#151412]/10 focus:bg-[#FFFFFF] focus:ring-[#151412]"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="bolsa-phone"
                          className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]"
                        >
                          WhatsApp / Teléfono
                        </label>
                        <input
                          id="bolsa-phone"
                          type="tel"
                          maxLength={30}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Ej: 300 123 4567"
                          className="mt-1.5 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#151412] outline-none ring-1 ring-[#151412]/10 focus:bg-[#FFFFFF] focus:ring-[#151412]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="bolsa-city"
                          className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]"
                        >
                          Ciudad *
                        </label>
                        <input
                          id="bolsa-city"
                          type="text"
                          required
                          maxLength={80}
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Ej: Mingueo / Santa Marta"
                          className="mt-1.5 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#151412] outline-none ring-1 ring-[#151412]/10 focus:bg-[#FFFFFF] focus:ring-[#151412]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="bolsa-address"
                        className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]"
                      >
                        Retiro en taller o dirección
                      </label>
                      <input
                        id="bolsa-address"
                        type="text"
                        maxLength={140}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Ej: Retiro en boutique Mingueo"
                        className="mt-1.5 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[13.5px] text-[#151412] outline-none ring-1 ring-[#151412]/10 focus:bg-[#FFFFFF] focus:ring-[#151412]"
                      />
                    </div>

                    <div>
                      <span className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                        Medio de pago preferido
                      </span>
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
                                  : "bg-[#EFEAE1] text-[#4D4A46] hover:bg-[#E4DACB]"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="bolsa-notes"
                        className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]"
                      >
                        Notas o medidas (opcional)
                      </label>
                      <textarea
                        id="bolsa-notes"
                        rows={2}
                        maxLength={350}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Ej: Estatura 1.65 m, entalle de cintura o fecha del evento..."
                        className="mt-1.5 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[13px] text-[#151412] outline-none ring-1 ring-[#151412]/10 focus:bg-[#FFFFFF] focus:ring-[#151412]"
                      />
                    </div>

                    {orderSent && (
                      <p className="rounded-xl bg-[#EFEAE1] px-3.5 py-2.5 text-[12px] text-[#151412]">
                        Se abrió WhatsApp con el resumen de tu pedido. Si no se
                        abrió automáticamente, pulsa nuevamente el botón.
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={!canSubmit}
                      className={`flex min-h-[46px] w-full items-center justify-center rounded-full px-6 text-[13px] font-semibold transition-colors ${
                        canSubmit
                          ? "bg-[#151412] text-[#FAF8F5] hover:bg-[#B83227] cursor-pointer"
                          : "bg-[#151412]/35 text-[#FAF8F5]/80 cursor-not-allowed"
                      }`}
                    >
                      Confirmar pedido por WhatsApp →
                    </button>

                    <p className="text-center font-mono text-[10px] text-[#7C7770]">
                      Atención directa · Próximamente pago en línea con Bold
                    </p>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
