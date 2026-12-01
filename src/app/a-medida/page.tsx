"use client";

import { useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { judithBoutique } from "@/content/site";

const STEPS = [
  { n: "01", title: "Conversación inicial", meta: "WhatsApp o taller", body: "Definimos ocasión, silueta y presupuesto antes de cortar." },
  { n: "02", title: "Tela y corte", meta: "Selección en mesa", body: "Escogemos textiles frescos para el Caribe y trazamos tu patrón." },
  { n: "03", title: "Prueba y ajuste", meta: "Entalle incluido", body: "Verificamos caída en cintura, busto y largo útil." },
  { n: "04", title: "Entrega final", meta: "5–8 días hábiles", body: "Retiro en Mingueo o despacho asegurado a todo el país." },
];

export default function AMedidaPage() {
  const [garmentType, setGarmentType] = useState("Vestido largo");
  const [occasion, setOccasion] = useState("Celebración de día");
  const [notes, setNotes] = useState("");

  const safeNotes = notes.trim().slice(0, 500);
  const phone = judithBoutique.whatsappNumber?.replace(/\D/g, "") || "573000000000";
  const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(
    `Hola Judith, quiero encargar una prenda a medida:\n• Tipo: ${garmentType}\n• Ocasión: ${occasion}${safeNotes ? `\n• Notas: ${safeNotes}` : ""}`
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#111113]">
      <SiteHeader />
      <main className="flex-1 px-5 pt-28 pb-24 sm:px-10">
        <div className="mx-auto max-w-[1160px]">
          <p className="eyebrow">Encargos · Mingueo, Dibulla</p>
          <h1 className="display-l mt-2">Confección a tu medida</h1>
          <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-[#4A4C52]">
            Trabajamos prendas sobre medidas exactas con acompañamiento directo de Judith Peña Zabaleta desde la elección de la tela hasta la entrega.
          </p>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
            {STEPS.map((s) => (
              <div key={s.n} className="rounded-3xl bg-[#F7F7F8] p-7">
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7D85]">
                  <span>{s.n}</span>
                  <span>{s.meta}</span>
                </div>
                <h2 className="mt-3 font-display text-[22px] font-bold tracking-[-0.02em]">{s.title}</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[#4A4C52]">{s.body}</p>
              </div>
            ))}
          </div>

          <section className="mt-14 rounded-3xl bg-[#F7F7F8] p-8 sm:p-10">
            <h2 className="display-m">Configura tu mensaje de encargo</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7D85]">Prenda</span>
                <select
                  value={garmentType}
                  onChange={(e) => setGarmentType(e.target.value)}
                  className="mt-2 w-full rounded-2xl bg-white px-4 py-3 text-[14px]"
                >
                  <option>Vestido largo</option>
                  <option>Vestido corto / midi</option>
                  <option>Conjunto dos piezas</option>
                  <option>Blusa o top</option>
                </select>
              </label>
              <label className="block">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7D85]">Ocasión</span>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="mt-2 w-full rounded-2xl bg-white px-4 py-3 text-[14px]"
                >
                  <option>Celebración de día</option>
                  <option>Evento de noche</option>
                  <option>Uso diario / viaje</option>
                </select>
              </label>
            </div>
            <label className="mt-5 block">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7D85]">Color o referencia</span>
              <textarea
                rows={3}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej: Talla M, estatura 1.65 m, color blanco o azul..."
                className="mt-2 w-full rounded-2xl bg-white p-4 text-[14px]"
              />
            </label>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6">
              Enviar solicitud por WhatsApp ↗
            </a>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
