"use client";

import Link from "next/link";
import { judithBoutique } from "@/content/site";
import { useBag } from "@/components/store/BagContext";
import { BrandLogo } from "@/components/ui/BrandLogo";

function PaymentLogos() {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      aria-label="Medios de pago aceptados"
    >
      {/* Nequi oficial */}
      <span
        title="Nequi"
        className="inline-flex h-7 items-center gap-1.5 rounded-md bg-white px-2.5 shadow-xs"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="9" height="9" rx="1.5" fill="#DA0081" />
          <path d="M13 4h4.5L13 13v7H8.5V13L13 4Z" fill="#200020" />
          <rect x="14" y="13" width="8" height="8" rx="1.5" fill="#200020" />
        </svg>
        <span className="text-[10.5px] font-bold tracking-[-0.02em] text-[#200020]">
          Nequi
        </span>
      </span>

      {/* DaviPlata oficial */}
      <span
        title="DaviPlata"
        className="inline-flex h-7 items-center gap-1.5 rounded-md bg-white px-2.5 shadow-xs"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#ED1C24" />
          <path
            d="M8.5 7.5h4.2c2.5 0 4.3 1.7 4.3 4.5s-1.8 4.5-4.3 4.5H8.5v-9Zm2.3 2v5h1.7c1.3 0 2.1-.9 2.1-2.5s-.8-2.5-2.1-2.5h-1.7Z"
            fill="#FFFFFF"
          />
        </svg>
        <span className="text-[10.5px] font-bold tracking-[-0.02em] text-[#ED1C24]">
          DaviPlata
        </span>
      </span>

      {/* Bancolombia oficial */}
      <span
        title="Bancolombia"
        className="inline-flex h-7 items-center gap-1.5 rounded-md bg-white px-2.5 shadow-xs"
      >
        <svg width="16" height="13" viewBox="0 0 28 22" aria-hidden="true">
          <path
            d="M2 7c5-3.2 12-3.2 19-0.8 2.2.8 4.2.5 5-.2v3.6c-2.5 1.2-5.4 1.1-8.5.1C11.5 7.6 6.2 8 2 10.6V7Z"
            fill="#FDDA24"
          />
          <path
            d="M2 11.4c5-3 11.5-2.6 17.8-.6 2.8.9 5 .8 6.2-.1v3.5c-2.2 1-5 1-8.2 0-5.8-1.8-11-1.6-15.8 1v-3.8Z"
            fill="#0033A0"
          />
          <path
            d="M2 15.8c4.8-2.5 10.6-2.2 16.5-.4 3 .9 5.5.8 7.5-.2v3.4c-2.4 1-5.5 1-9 0-5.2-1.5-10.2-1.4-15 .9v-3.7Z"
            fill="#EF3340"
          />
        </svg>
        <span className="text-[10px] font-bold tracking-[-0.02em] text-[#151412]">
          Bancolombia
        </span>
      </span>

      {/* Visa oficial */}
      <span
        title="Visa"
        className="inline-flex h-7 items-center justify-center rounded-md bg-white px-2.5 shadow-xs"
      >
        <svg width="34" height="12" viewBox="0 0 56 18" aria-hidden="true">
          <path
            d="M22.2 1.8 17 16.2h-4.1L9.5 4.4c-.2-.8-.4-1.1-1-1.4C7.4 2.4 5.7 1.9 4.2 1.6l.1-.6h6.6c.9 0 1.6.6 1.8 1.6l1.6 8.5 4-10.1h3.9Zm15.9 9.7c0-3.8-5.2-4-5.2-5.7 0-.5.5-1.1 1.6-1.2.5-.1 2-.1 3.7.7l.7-3.1c-.9-.3-2.1-.7-3.6-.7-3.8 0-6.5 2-6.5 4.9 0 2.1 1.9 3.3 3.4 4 1.5.7 2 1.2 2 1.9 0 1-1.2 1.5-2.3 1.5-1.9 0-3-.5-3.9-.9l-.7 3.2c.9.4 2.5.8 4.2.8 4 0 6.6-2 6.6-5.4Zm9.9 4.7H51.5L48.4 1.8h-3.2c-.7 0-1.4.4-1.6 1.1l-5.7 13.3h4l.8-2.2h4.9l.4 2.2Zm-4.2-5.2 2-5.5 1.1 5.5h-3.1ZM27.9 1.8l-3.1 14.4h-3.8L24.1 1.8h3.8Z"
            fill="#1A1F71"
          />
          <path d="M10.9 1.6 4.2 1.6l-.1.6c2.7.7 4.9 2.3 5.7 4.2l1.1-4.8Z" fill="#F7B600" />
        </svg>
      </span>

      {/* Mastercard oficial */}
      <span
        title="Mastercard"
        className="inline-flex h-7 items-center justify-center rounded-md bg-white px-2.5 shadow-xs"
      >
        <svg width="26" height="16" viewBox="0 0 36 22" aria-hidden="true">
          <circle cx="13" cy="11" r="8.5" fill="#EB001B" />
          <circle cx="23" cy="11" r="8.5" fill="#F79E1B" />
          <path
            d="M18 4.3a8.47 8.47 0 0 1 0 13.4 8.47 8.47 0 0 1 0-13.4Z"
            fill="#FF5F00"
          />
        </svg>
      </span>
    </div>
  );
}

export function SiteFooter() {
  const { openCustomOrder } = useBag();
  const phone =
    judithBoutique.whatsappNumber?.replace(/\D/g, "") || "573000000000";
  const waHref = `https://wa.me/${phone}?text=${encodeURIComponent(
    "Hola Judith Buti, quiero información sobre sus prendas y pedidos."
  )}`;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer id="pie-de-pagina" className="bg-[#1C1C1F] text-[#FAF8F5]">
      <div className="mx-auto max-w-[1360px] px-5 pt-12 pb-8 sm:px-8 md:pt-16">
        {/* Diseño organizado: mínimo 2 columnas en móvil y 4 columnas en escritorio */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-8">
          {/* Bloque de marca y redes oficiales redondas */}
          <div className="col-span-2 lg:col-span-4">
            <div className="flex flex-wrap items-center justify-between gap-4 lg:block">
              <div>
                <Link href="/" aria-label="Judith Boutique — Inicio">
                  <BrandLogo variant="dark-bg" size="md" repeatIntervalMs={0} />
                </Link>
                <p className="mt-2.5 max-w-[32ch] text-[13px] leading-relaxed text-[#FAF8F5]/68">
                  Moda femenina confeccionada en series cortas y a medida desde
                  el Caribe colombiano.
                </p>
              </div>

              {/* Iconos redondos con color oficial de Instagram y WhatsApp */}
              <div className="flex items-center gap-3 lg:mt-5">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp oficial de Judith Buti"
                  className="flex size-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm transition-transform hover:scale-105"
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.28-1.38A9.93 9.93 0 1 0 12.04 2Zm5.8 14.08c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.52.25.6.86 2.09.94 2.24.08.15.13.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.3.32-.13.62.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.58.35.08.13.08.73-.17 1.42Z" />
                  </svg>
                </a>

                <a
                  href={judithBoutique.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram oficial de Judith Buti"
                  className="flex size-10 items-center justify-center rounded-full text-white shadow-sm transition-transform hover:scale-105"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 107%, #FDF497 0%, #FDF497 5%, #FD5949 45%, #D6249F 60%, #285AEB 90%)",
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" />
                  </svg>
                </a>

                {judithBoutique.email && (
                  <a
                    href={`mailto:${judithBoutique.email}`}
                    aria-label="Correo de Judith Buti"
                    className="flex size-10 items-center justify-center rounded-full bg-[#FAF8F5]/12 text-[#FAF8F5] transition-colors hover:bg-[#FAF8F5] hover:text-[#151412]"
                  >
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      aria-hidden="true"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m4 7 8 6 8-6" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Columna 1 de navegación (2 columnas reales en móvil) */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-[12.5px] font-semibold text-[#FAF8F5]">
              Enlaces rápidos
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#FAF8F5]/68">
              <li>
                <Link href="/" className="transition-colors hover:text-[#FAF8F5]">
                  Inicio
                </Link>
              </li>
              <li>
                <Link
                  href="/tienda"
                  className="transition-colors hover:text-[#FAF8F5]"
                >
                  Tienda
                </Link>
              </li>
              <li>
                <Link
                  href="/coleccion"
                  className="transition-colors hover:text-[#FAF8F5]"
                >
                  Colección
                </Link>
              </li>
              <li>
                <Link
                  href="/bolsa"
                  className="transition-colors hover:text-[#FAF8F5]"
                >
                  Mi bolsa / Carrito
                </Link>
              </li>
              <li>
                <Link
                  href="/a-medida"
                  className="transition-colors hover:text-[#FAF8F5]"
                >
                  A medida
                </Link>
              </li>
              <li>
                <Link
                  href="/la-casa"
                  className="transition-colors hover:text-[#FAF8F5]"
                >
                  La Casa Taller
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 2 de navegación */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="text-[12.5px] font-semibold text-[#FAF8F5]">
              Atención al cliente
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#FAF8F5]/68">
              <li>
                <button
                  type="button"
                  onClick={() => openCustomOrder()}
                  className="text-left transition-colors hover:text-[#FAF8F5] cursor-pointer"
                >
                  Encargo a medida
                </button>
              </li>
              <li>
                <Link
                  href="/preguntas#tallas"
                  className="transition-colors hover:text-[#FAF8F5]"
                >
                  Guía de tallas
                </Link>
              </li>
              <li>
                <Link
                  href="/preguntas"
                  className="transition-colors hover:text-[#FAF8F5]"
                >
                  Preguntas frecuentes
                </Link>
              </li>
              <li>
                <Link
                  href="/legales/cambios"
                  className="transition-colors hover:text-[#FAF8F5]"
                >
                  Cambios y entalle
                </Link>
              </li>
              <li>
                <Link
                  href="/legales/privacidad"
                  className="transition-colors hover:text-[#FAF8F5]"
                >
                  Privacidad
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna de contacto */}
          <div className="col-span-2 border-t border-[#FAF8F5]/8 pt-6 lg:col-span-3 lg:border-t-0 lg:pt-0">
            <h3 className="text-[12.5px] font-semibold text-[#FAF8F5]">
              Contacto
            </h3>
            <ul className="mt-3.5 grid grid-cols-1 gap-2.5 text-[13px] text-[#FAF8F5]/68 sm:grid-cols-2 lg:grid-cols-1">
              {judithBoutique.email && (
                <li className="flex items-center gap-2.5">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="shrink-0 text-[#FAF8F5]/55"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>
                  <a
                    href={`mailto:${judithBoutique.email}`}
                    className="transition-colors hover:text-[#FAF8F5]"
                  >
                    {judithBoutique.email}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2.5">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="shrink-0 text-[#FAF8F5]/55"
                  aria-hidden="true"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
                </svg>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#FAF8F5]"
                >
                  WhatsApp · {judithBoutique.handle}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="mt-0.5 shrink-0 text-[#FAF8F5]/55"
                  aria-hidden="true"
                >
                  <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
                  <circle cx="12" cy="11" r="2" />
                </svg>
                <span>{judithBoutique.city}, La Guajira</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Barra inferior: Copyright + Iconos oficiales de medios de pago + Subir */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#FAF8F5]/10 pt-6 md:flex-row md:items-center">
          <p className="text-[12px] text-[#FAF8F5]/55">
            © {new Date().getFullYear()} {judithBoutique.name}. Todos los
            derechos reservados.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 w-full md:w-auto">
            <PaymentLogos />

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Volver arriba"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#FAF8F5]/20 text-[13px] text-[#FAF8F5]/80 transition-colors hover:bg-[#FAF8F5] hover:text-[#151412] cursor-pointer"
            >
              ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
