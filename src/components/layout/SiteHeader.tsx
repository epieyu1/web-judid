"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { MAIN_NAV, judithBoutique } from "@/content/site";
import { useBag } from "@/components/store/BagContext";

function ActiveNavLinks() {
  const pathname = usePathname();
  return (
    <>
      <Link
        href="/#perchero"
        className="text-[12.5px] font-medium tracking-[-0.01em] text-[#4D4A46] transition-colors hover:text-[#151412]"
      >
        Perchero
      </Link>
      <Link
        href="/#destacadas"
        className="text-[12.5px] font-medium tracking-[-0.01em] text-[#4D4A46] transition-colors hover:text-[#151412]"
      >
        Destacadas
      </Link>
      <Link
        href="/#lookbook"
        className="text-[12.5px] font-medium tracking-[-0.01em] text-[#4D4A46] transition-colors hover:text-[#151412]"
      >
        Lookbook
      </Link>
      {MAIN_NAV.map((item) => {
        const active =
          pathname === item.href || pathname?.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`text-[12.5px] font-medium tracking-[-0.01em] transition-colors ${
              active ? "text-[#151412] font-semibold" : "text-[#4D4A46] hover:text-[#151412]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

type Props = {
  onOpenWhatsApp?: (message: string) => void;
};

export function SiteHeader({ onOpenWhatsApp }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalCount, openBag } = useBag();

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#151412]/8 bg-[#FAF8F5]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[58px] max-w-[1440px] items-center justify-between px-5 sm:h-[62px] sm:px-10">
          <Link
            href="/"
            aria-label="Judith Buti — Inicio"
            className="flex items-baseline gap-2.5"
          >
            <span className="font-display text-[24px] leading-none tracking-[-0.02em] text-[#151412] sm:text-[26px]">
              Judith Buti
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7770] sm:inline-block">
              Mingueo
            </span>
          </Link>

          <nav
            aria-label="Principal"
            className="hidden items-center gap-7 lg:flex"
          >
            <Suspense fallback={null}>
              <ActiveNavLinks />
            </Suspense>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-bag-trigger
              onClick={openBag}
              aria-label={`Abrir bolsa de compras (${totalCount} prendas)`}
              className="flex min-h-[40px] items-center gap-2 rounded-full bg-[#151412] px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[#2C2926] cursor-pointer"
            >
              <span>Bolsa</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  totalCount > 0 ? "text-[#F7B8AE]" : "text-white/75"
                }`}
              >
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú móvil"
              className="flex min-h-[40px] items-center rounded-full bg-[#FFFFFF] px-4 text-[12px] font-semibold text-[#151412] shadow-xs hover:bg-[#F2EDE6] lg:hidden cursor-pointer"
            >
              Menú
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#FAF8F5] px-5 py-6 text-[#151412] lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[#151412]/8 pb-4">
            <div>
              <span className="font-display text-[26px] leading-none tracking-[-0.02em]">
                Judith Buti
              </span>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7C7770]">
                Boutique &amp; Taller · Mingueo
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="min-h-[42px] rounded-full bg-[#FFFFFF] px-4 text-[12px] font-semibold text-[#151412] shadow-xs cursor-pointer"
            >
              Cerrar
            </button>
          </div>

          <nav aria-label="Menú móvil" className="my-auto flex flex-col divide-y divide-[#151412]/8">
            <Link
              href="/#perchero"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-3.5 text-[18px] font-medium tracking-[-0.015em]"
            >
              <span>Perchero</span>
              <span className="font-mono text-[11px] text-[#B83227]">01</span>
            </Link>
            <Link
              href="/#destacadas"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-3.5 text-[18px] font-medium tracking-[-0.015em]"
            >
              <span>Prendas destacadas</span>
              <span className="font-mono text-[11px] text-[#7C7770]">02</span>
            </Link>
            <Link
              href="/#lookbook"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-3.5 text-[18px] font-medium tracking-[-0.015em]"
            >
              <span>Lookbook Caribe</span>
              <span className="font-mono text-[11px] text-[#7C7770]">03</span>
            </Link>
            {MAIN_NAV.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3.5 text-[18px] font-medium tracking-[-0.015em]"
              >
                <span>{item.label}</span>
                <span className="font-mono text-[11px] text-[#7C7770]">0{idx + 4}</span>
              </Link>
            ))}
          </nav>

          <div className="border-t border-[#151412]/8 pt-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7C7770]">
              {judithBoutique.legalFounder} · La Guajira
            </p>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (onOpenWhatsApp) {
                  onOpenWhatsApp("Hola Judith, te escribo desde la tienda web.");
                } else {
                  openBag();
                }
              }}
              className="mt-3 w-full rounded-full bg-[#151412] py-3.5 text-[13px] font-semibold text-white cursor-pointer"
            >
              Abrir Bolsa ({totalCount})
            </button>
          </div>
        </div>
      )}
    </>
  );
}
