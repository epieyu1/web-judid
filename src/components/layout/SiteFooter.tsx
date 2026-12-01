"use client";

import Link from "next/link";
import { judithBoutique } from "@/content/site";
import { useBag } from "@/components/store/BagContext";

type Props = {
  onOpenWhatsApp?: (message: string) => void;
};

export function SiteFooter({ onOpenWhatsApp }: Props) {
  const { openBag, totalCount } = useBag();
  const emailLabel = judithBoutique.email ?? "taller@judithbuti.co";
  const cityLabel = judithBoutique.city ?? "Mingueo, Dibulla";

  return (
    <footer className="overflow-hidden bg-[#111214] px-5 pt-14 pb-8 text-[#FAF8F5] sm:px-10 md:pt-20 md:pb-10">
      <div className="mx-auto max-w-[1440px]">
        {/* Móvil: 2 columnas superiores (Navegación + Dirección) y Síguenos debajo; Desktop: 3 columnas */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 pb-12 md:grid-cols-3 md:items-start md:gap-8 md:pb-20">
          {/* Columna 1 (izq en móvil y desktop): Navegación vertical */}
          <nav aria-label="Enlaces del pie de página" className="md:order-1">
            <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]/45 md:hidden">
              Explorar
            </p>
            <ul className="space-y-2 text-[14px] text-[#FAF8F5]/80">
              <li>
                <Link href="/#perchero" className="transition-colors hover:text-white">
                  Inicio
                </Link>
              </li>
              <li>
                <Link href="/coleccion" className="transition-colors hover:text-white">
                  Colección
                </Link>
              </li>
              <li>
                <Link href="/a-medida" className="transition-colors hover:text-white">
                  A medida
                </Link>
              </li>
              <li>
                <Link href="/la-casa" className="transition-colors hover:text-white">
                  La Casa
                </Link>
              </li>
              <li>
                <Link href="/envios" className="transition-colors hover:text-white">
                  Envíos
                </Link>
              </li>
            </ul>
          </nav>

          {/* Columna 2 en móvil (der en móvil y desktop): Dirección */}
          <div className="text-left md:order-3 md:text-right">
            <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]/45 md:mb-0 md:text-[14px] md:font-medium md:normal-case md:tracking-normal md:text-white">
              Dirección
            </p>
            <address className="not-italic text-[13.5px] leading-relaxed text-[#FAF8F5]/75 md:mt-4">
              Taller {judithBoutique.name},
              <br />
              {cityLabel},
              <br />
              La Guajira, Colombia.
            </address>
            <p className="mt-3 text-[12px] leading-relaxed text-[#FAF8F5]/50 md:hidden">
              {judithBoutique.schedule ?? "Lun – Sáb · 9:00 a. m. – 6:30 p. m."}
            </p>
          </div>

          {/* Bloque Síguenos: 2 columnas en móvil (ancho completo) y centrado en desktop */}
          <div className="col-span-2 flex flex-col items-start border-t border-white/8 pt-8 md:order-2 md:col-span-1 md:items-center md:border-t-0 md:pt-0 md:text-center">
            <p className="text-[14px] font-medium text-white">Síguenos</p>
            <a
              href={`mailto:${emailLabel}`}
              className="mt-2.5 text-[13.5px] text-[#FAF8F5]/75 transition-colors hover:text-white md:mt-4"
            >
              {emailLabel}
            </a>
            <p className="mt-1 hidden text-[13px] text-[#FAF8F5]/55 md:block">
              {judithBoutique.schedule ?? "Lun – Sáb · 9:00 a. m. – 6:30 p. m."}
            </p>

            {/* Iconos sociales y bolsa con color real de marca */}
            <div className="mt-5 flex items-center gap-3 md:mt-6">
              <button
                type="button"
                aria-label="Escribir por WhatsApp"
                onClick={() =>
                  onOpenWhatsApp
                    ? onOpenWhatsApp("Hola Judith, te escribo desde tu tienda web.")
                    : openBag()
                }
                className="flex size-11 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </button>

              <a
                href={judithBoutique.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram ${judithBoutique.handle}`}
                className="flex size-11 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-sm transition-transform hover:scale-105 active:scale-95"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>

              <button
                type="button"
                aria-label={`Abrir bolsa (${totalCount} prendas)`}
                onClick={openBag}
                className="flex size-11 items-center justify-center rounded-full bg-[#B83227] text-white shadow-sm transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Nivel Medio: En móvil 2 columnas para legales + copyright debajo; en desktop 1 fila de 3 */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/8 pt-7 pb-9 text-[12.5px] text-[#FAF8F5]/65 md:flex md:flex-row md:items-center md:justify-between md:pb-10">
          <span className="col-span-2 order-3 text-[#FAF8F5]/50 md:order-1 md:text-[#FAF8F5]/65">
            © 2026 Judith Buti. Todos los derechos reservados.
          </span>
          <Link href="/legales/terminos" className="order-1 transition-colors hover:text-white md:order-2">
            Términos y condiciones
          </Link>
          <Link href="/legales/datos" className="order-2 transition-colors hover:text-white md:order-3">
            Política de privacidad
          </Link>
        </div>

        {/* Nivel Inferior: Marca monumental de extremo a extremo */}
        <div className="pt-1 select-none" aria-hidden="true">
          <div className="flex items-center justify-between gap-3 sm:gap-6">
            <span className="h-[clamp(30px,8.5vw,126px)] w-[clamp(30px,8.5vw,126px)] shrink-0 rounded-tr-[clamp(20px,5.8vw,84px)] bg-[#FAF8F5]" />
            <p className="w-full text-right font-sans text-[clamp(32px,10vw,164px)] font-medium leading-[0.82] tracking-[-0.045em] text-[#FAF8F5]">
              JUDITH BUTI
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
