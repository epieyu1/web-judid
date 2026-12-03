"use client";

import { useEffect, useState } from "react";
import { judithBoutique } from "@/content/site";
import { useBag } from "./BagContext";

const GARMENT_TYPES = [
  "Vestido de gala",
  "Vestido de día",
  "Vestido de ceremonia / boda",
  "Conjunto dos piezas",
  "Blusa o top",
] as const;

const OCCASIONS = [
  "Evento de noche / gala",
  "Boda o ceremonia",
  "Celebración de día / playa",
  "Uso diario / viaje",
] as const;

export function CustomOrderModal() {
  const { isCustomOrderOpen, customOrderPrefill, closeCustomOrder } = useBag();

  const [garmentType, setGarmentType] = useState<string>(GARMENT_TYPES[0]);
  const [occasion, setOccasion] = useState<string>(OCCASIONS[0]);
  const [sizeMode, setSizeMode] = useState<"estandar" | "medidas">("medidas");
  const [standardSize, setStandardSize] = useState("M");
  const [bust, setBust] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [height, setHeight] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [city, setCity] = useState("Mingueo, La Guajira");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isCustomOrderOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCustomOrder();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCustomOrderOpen, closeCustomOrder]);

  if (!isCustomOrderOpen) return null;

  const canSend = customerName.trim().length >= 2;
  const effectiveNotes = notes || customOrderPrefill;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend) return;

    const phone =
      judithBoutique.whatsappNumber?.replace(/\D/g, "") || "573000000000";

    const lines = [
      "Hola Judith Buti, quiero solicitar una *confección a medida*:",
      "",
      `• Nombre: ${customerName.trim()}`,
      city.trim() ? `• Ciudad: ${city.trim()}` : "",
      `• Prenda: ${garmentType}`,
      `• Ocasión: ${occasion}`,
      sizeMode === "estandar"
        ? `• Talla base: ${standardSize} (con ajuste en taller)`
        : `• Medidas (cm): Busto ${bust || "por confirmar"} · Cintura ${waist || "por confirmar"} · Cadera ${hip || "por confirmar"} · Estatura ${height || "por confirmar"}`,
      effectiveNotes.trim() ? `• Color / Referencia: ${effectiveNotes.trim()}` : "",
      "",
      "¿Me indicas disponibilidad de telas, valor estimado y fecha de entrega?",
    ].filter(Boolean);

    setSubmitted(true);
    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Solicitar confección a medida"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#151412]/50 p-4 backdrop-blur-[2px] sm:p-6"
      onClick={closeCustomOrder}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[620px] rounded-3xl bg-[#FAF8F5] p-6 text-[#151412] shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#151412]/10 pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B83227]">
              Taller Judith Buti · Mingueo
            </p>
            <h2 className="font-display mt-1 text-[30px] leading-none tracking-[-0.02em]">
              Encargo <em className="italic">a tu medida</em>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCustomOrder}
            aria-label="Cerrar formulario a medida"
            className="flex size-9 items-center justify-center rounded-full bg-[#FFFFFF] text-[13px] text-[#151412] shadow-xs hover:bg-[#F2EDE6] cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                Tu nombre *
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej: Camila Ospino"
                className="mt-1.5 w-full rounded-xl bg-[#FFFFFF] px-3.5 py-2.5 text-[13.5px] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                Ciudad
              </label>
              <input
                type="text"
                maxLength={80}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ej: Mingueo / Santa Marta"
                className="mt-1.5 w-full rounded-xl bg-[#FFFFFF] px-3.5 py-2.5 text-[13.5px] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                Tipo de prenda
              </label>
              <select
                value={garmentType}
                onChange={(e) => setGarmentType(e.target.value)}
                className="mt-1.5 w-full rounded-xl bg-[#FFFFFF] px-3.5 py-2.5 text-[13.5px] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
              >
                {GARMENT_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                Ocasión
              </label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="mt-1.5 w-full rounded-xl bg-[#FFFFFF] px-3.5 py-2.5 text-[13.5px] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
              >
                {OCCASIONS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Selector de talla o medidas exactas */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
                Referencia de talla
              </span>
              <div className="inline-flex rounded-full bg-[#EDE3D4] p-0.5 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => setSizeMode("medidas")}
                  className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                    sizeMode === "medidas"
                      ? "bg-[#151412] text-[#FAF8F5]"
                      : "text-[#4D4A46]"
                  }`}
                >
                  Medidas exactas
                </button>
                <button
                  type="button"
                  onClick={() => setSizeMode("estandar")}
                  className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                    sizeMode === "estandar"
                      ? "bg-[#151412] text-[#FAF8F5]"
                      : "text-[#4D4A46]"
                  }`}
                >
                  Talla base
                </button>
              </div>
            </div>

            {sizeMode === "medidas" ? (
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <input
                  type="text"
                  maxLength={12}
                  value={bust}
                  onChange={(e) => setBust(e.target.value)}
                  placeholder="Busto (cm)"
                  className="rounded-xl bg-[#FFFFFF] px-3 py-2 text-[12.5px] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
                />
                <input
                  type="text"
                  maxLength={12}
                  value={waist}
                  onChange={(e) => setWaist(e.target.value)}
                  placeholder="Cintura (cm)"
                  className="rounded-xl bg-[#FFFFFF] px-3 py-2 text-[12.5px] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
                />
                <input
                  type="text"
                  maxLength={12}
                  value={hip}
                  onChange={(e) => setHip(e.target.value)}
                  placeholder="Cadera (cm)"
                  className="rounded-xl bg-[#FFFFFF] px-3 py-2 text-[12.5px] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
                />
                <input
                  type="text"
                  maxLength={12}
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="Estatura (cm)"
                  className="rounded-xl bg-[#FFFFFF] px-3 py-2 text-[12.5px] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
                />
              </div>
            ) : (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {["XS", "S", "M", "L", "XL"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStandardSize(s)}
                    className={`min-h-[36px] min-w-[44px] rounded-full px-3 font-mono text-[12px] transition-colors cursor-pointer ${
                      standardSize === s
                        ? "bg-[#151412] text-[#FAF8F5] font-semibold"
                        : "bg-[#FFFFFF] text-[#151412] shadow-xs hover:bg-[#F2EDE6]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#4D4A46]">
              Color, tela o prenda de referencia
            </label>
            <textarea
              rows={2}
              maxLength={400}
              value={effectiveNotes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej: Vestido largo en satín malva o blanco strapless para boda..."
              className="mt-1.5 w-full rounded-xl bg-[#FFFFFF] px-3.5 py-2.5 text-[13.5px] shadow-xs outline-none ring-1 ring-[#151412]/10 focus:ring-[#151412]"
            />
          </div>

          {submitted && (
            <p className="rounded-xl bg-[#EDE3D4] px-3.5 py-2.5 text-[12px] text-[#151412]">
              Solicitud lista en WhatsApp. Puedes cerrarla o ajustar detalles si
              lo deseas.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeCustomOrder}
              className="min-h-[42px] rounded-full bg-[#FFFFFF] px-5 text-[12.5px] font-medium text-[#4D4A46] shadow-xs hover:bg-[#F2EDE6] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!canSend}
              className={`min-h-[42px] rounded-full px-6 text-[12.5px] font-semibold transition-colors ${
                canSend
                  ? "bg-[#151412] text-[#FAF8F5] hover:bg-[#B83227] cursor-pointer"
                  : "bg-[#151412]/35 text-[#FAF8F5]/80 cursor-not-allowed"
              }`}
            >
              Solicitar por WhatsApp →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
