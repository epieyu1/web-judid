"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useBag } from "@/components/store/BagContext";
import { judithBoutique } from "@/content/site";

const NAV_ITEMS = [
  { href: "/", label: "Inicio", index: "01" },
  { href: "/tienda", label: "Tienda", index: "02" },
  { href: "/#categorias", label: "Categorías", index: "03" },
  { href: "/coleccion", label: "Colección", index: "04" },
  { href: "/a-medida", label: "A medida", index: "05" },
  { href: "/#pie-de-pagina", label: "Contacto", index: "06" },
] as const;

function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <>
      {NAV_ITEMS.map((item) => {
        const isHome = item.href === "/" && pathname === "/";
        const isRouteMatch =
          item.href !== "/" &&
          !item.href.startsWith("/#") &&
          (pathname === item.href || pathname?.startsWith(`${item.href}/`));
        const active = isHome || isRouteMatch;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`relative py-1 text-[13px] transition-colors ${
              active
                ? "font-semibold text-[#151412] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#151412]"
                : "font-medium text-[#4D4A46] hover:text-[#151412]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalCount, openBag, openCustomOrder } = useBag();

  const phone =
    judithBoutique.whatsappNumber?.replace(/\D/g, "") || "573000000000";
  const waHref = `https://wa.me/${phone}?text=${encodeURIComponent(
    "Hola Judith Buti, quiero información sobre sus prendas y confección a medida."
  )}`;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#151412]/8 bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[62px] max-w-[1360px] items-center justify-between px-5 sm:px-8">
          {/* Marca a la izquierda */}
          <Link
            href="/"
            aria-label="Judith Buti — Inicio"
            className="font-display text-[21px] tracking-[0.06em] uppercase text-[#151412] sm:text-[24px]"
          >
            Judith Buti
          </Link>

          {/* Navegación centrada (escritorio) */}
          <nav
            aria-label="Principal"
            className="hidden items-center gap-7 lg:flex"
          >
            <Suspense fallback={null}>
              <DesktopNavLinks />
            </Suspense>
          </nav>

          {/* Acciones a la derecha (SIN lupa): A medida · Bolsa · Menú 2 barras */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => openCustomOrder()}
              aria-label="Solicitar confección a medida"
              className="hidden min-h-[36px] items-center rounded-full bg-[#F2EDE6] px-3.5 text-[12px] font-medium text-[#151412] transition-colors hover:bg-[#E7D6C0] sm:inline-flex cursor-pointer"
            >
              A medida
            </button>

            <button
              type="button"
              data-bag-trigger
              onClick={openBag}
              aria-label={`Abrir bolsa de compras (${totalCount} prendas)`}
              className="relative flex size-10 items-center justify-center rounded-full text-[#151412] transition-colors hover:bg-[#F2EDE6] cursor-pointer"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 8h12l1 12H5L6 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              <span className="absolute right-0.5 top-0.5 flex min-w-[17px] items-center justify-center rounded-full bg-[#151412] px-1 py-0.5 font-mono text-[9.5px] leading-none font-semibold text-[#FAF8F5] tabular-nums">
                {totalCount}
              </span>
            </button>

            {/* Icono de menú sobrio de exactamente 2 barras */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú móvil"
              aria-expanded={mobileOpen}
              className="flex size-10 items-center justify-center rounded-full text-[#151412] transition-colors hover:bg-[#F2EDE6] lg:hidden cursor-pointer"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 9h16" />
                <path d="M4 15h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Menú móvil sobrio, sereno y armonioso (panel lateral derecho) */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 lg:hidden ${
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className="absolute inset-0 bg-[#151412]/36 backdrop-blur-[3px]"
          onClick={() => setMobileOpen(false)}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal"
          className={`absolute right-0 top-0 flex h-full w-[84%] max-w-[330px] flex-col justify-between bg-[#FAF8F5] px-7 py-7 text-[#151412] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Cabecera serena */}
          <div>
            <div className="flex items-center justify-between pb-6">
              <div>
                <span className="font-display text-[21px] tracking-[0.06em] uppercase text-[#151412]">
                  Judith Buti
                </span>
                <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#7C7770]">
                  Mingueo · La Guajira
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Cerrar menú"
                className="flex size-9 items-center justify-center rounded-full bg-[#EFEAE1] text-[13px] text-[#151412] transition-colors hover:bg-[#E4DACB] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="h-px w-full bg-[#151412]/8" aria-hidden="true" />

            {/* Navegación editorial aireada */}
            <nav aria-label="Navegación móvil" className="mt-6 flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="group flex items-baseline justify-between py-2.5 text-[#151412] transition-colors hover:text-[#B83227]"
                >
                  <span className="font-display text-[26px] leading-none tracking-[-0.015em]">
                    {item.label}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#7C7770] group-hover:text-[#B83227]">
                    {item.index}
                  </span>
                </Link>
              ))}
              <Link
                href="/bolsa"
                onClick={() => setMobileOpen(false)}
                className="group flex items-baseline justify-between py-2.5 text-[#151412] transition-colors hover:text-[#B83227]"
              >
                <span className="font-display text-[26px] leading-none tracking-[-0.015em]">
                  Mi bolsa ({totalCount})
                </span>
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#7C7770] group-hover:text-[#B83227]">
                  07
                </span>
              </Link>
            </nav>
          </div>

          {/* Pie armónico con acción a medida + canales oficiales */}
          <div className="border-t border-[#151412]/8 pt-5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openCustomOrder();
              }}
              className="flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#151412] px-5 text-[12.5px] font-semibold text-[#FAF8F5] transition-colors hover:bg-[#B83227] cursor-pointer"
            >
              Encargar a medida →
            </button>

            <div className="mt-4 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7C7770]">
                {judithBoutique.handle}
              </span>
              <div className="flex items-center gap-2.5">
                <a
                  href={judithBoutique.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex size-8 items-center justify-center rounded-full text-white shadow-xs"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 107%, #FDF497 0%, #FDF497 5%, #FD5949 45%, #D6249F 60%, #285AEB 90%)",
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
                  </svg>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="flex size-8 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xs"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.28-1.38A9.93 9.93 0 1 0 12.04 2Zm5.8 14.08c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.52.25.6.86 2.09.94 2.24.08.15.13.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.3.32-.13.62.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.58.35.08.13.08.73-.17 1.42Z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
