"use client";

import { EmbroideredBoutiqueCanvas } from "@/components/ui/EmbroideredBoutiqueCanvas";

interface BrandLogoProps {
  variant?: "light-bg" | "dark-bg";
  size?: "sm" | "md";
  /** Intervalo de repetición en ms (por defecto cada 15s en el header) */
  repeatIntervalMs?: number;
}

/**
 * Logo oficial de Judith Boutique:
 * - Abreviatura circular JB a la izquierda.
 * - "JUDITH" y "BOUTIQUE" en MAYÚSCULAS, mismo tamaño y peso visual.
 * - "BOUTIQUE" bordado con puntada satín 3D real en Canvas HD y aguja de costura,
 *   repitiéndose cada ~15s en el header.
 */
export function BrandLogo({
  variant = "light-bg",
  size = "md",
  repeatIntervalMs = 15000,
}: BrandLogoProps) {
  const isDarkBg = variant === "dark-bg";
  const isSm = size === "sm";

  const primaryText = isDarkBg ? "text-[#FAF8F5]" : "text-[#151412]";
  const emblemRing = isDarkBg
    ? "border-[#FAF8F5]/28 bg-[#FAF8F5]/6 text-[#FAF8F5]"
    : "border-[#151412]/22 bg-[#F2EDE6]/85 text-[#151412]";
  const threadColor = isDarkBg ? "#E46B5E" : "#B83227";
  const textSize = isSm ? "text-[17px]" : "text-[17px] sm:text-[21px]";
  const canvasHeight = isSm ? 17 : 19;

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Abreviatura circular JB */}
      <span
        aria-hidden="true"
        className={`relative flex shrink-0 items-center justify-center rounded-full border transition-colors ${emblemRing} ${
          isSm ? "size-7" : "size-7 sm:size-8"
        }`}
      >
        <span
          className={`font-display leading-none tracking-[-0.04em] ${
            isSm ? "text-[12px]" : "text-[12.5px] sm:text-[14px]"
          }`}
        >
          J<span style={{ color: threadColor }}>B</span>
        </span>
      </span>

      {/* Texto en MAYÚSCULAS: JUDITH + BOUTIQUE bordado en Canvas HD */}
      <span className="inline-flex items-center gap-1.5 leading-none">
        <span
          className={`font-display font-normal uppercase leading-none tracking-[0.07em] ${primaryText} ${textSize}`}
        >
          JUDITH
        </span>
        <EmbroideredBoutiqueCanvas
          heightPx={canvasHeight}
          threadColor={threadColor}
          showNeedle={true}
          durationMs={2100}
          repeatIntervalMs={repeatIntervalMs}
          className="-mt-[3px]"
        />
      </span>
    </span>
  );
}
