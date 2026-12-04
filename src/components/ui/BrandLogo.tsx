interface BrandLogoProps {
  variant?: "light-bg" | "dark-bg";
  size?: "sm" | "md";
}

/**
 * Emblema tipográfico sobrio de la marca: monograma JB en marco fino +
 * composición bicolor Judith (carbón/marfil) + Boutique (carmesí tierra).
 */
export function BrandLogo({
  variant = "light-bg",
  size = "md",
}: BrandLogoProps) {
  const isDarkBg = variant === "dark-bg";
  const isSm = size === "sm";

  const primaryText = isDarkBg ? "text-[#FAF8F5]" : "text-[#151412]";
  const accentText = isDarkBg ? "text-[#E46B5E]" : "text-[#B83227]";
  const emblemRing = isDarkBg
    ? "border-[#FAF8F5]/28 bg-[#FAF8F5]/6 text-[#FAF8F5]"
    : "border-[#151412]/22 bg-[#F2EDE6]/85 text-[#151412]";
  const emblemAccent = isDarkBg ? "text-[#E46B5E]" : "text-[#B83227]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Monograma editorial JB con punto carmesí */}
      <span
        aria-hidden="true"
        className={`relative flex shrink-0 items-center justify-center rounded-full border transition-colors ${emblemRing} ${
          isSm ? "size-7" : "size-8"
        }`}
      >
        <span
          className={`font-display leading-none tracking-[-0.04em] ${
            isSm ? "text-[12.5px]" : "text-[14px]"
          }`}
        >
          J<span className={emblemAccent}>B</span>
        </span>
      </span>

      {/* Texto bicolor Judith Boutique */}
      <span className="inline-flex items-baseline gap-1.5 leading-none">
        <span
          className={`font-display uppercase tracking-[0.06em] ${primaryText} ${
            isSm ? "text-[19px]" : "text-[20px] sm:text-[23px]"
          }`}
        >
          Judith
        </span>
        <span
          className={`font-display italic tracking-[0.02em] ${accentText} ${
            isSm ? "text-[18.5px]" : "text-[19.5px] sm:text-[22px]"
          }`}
        >
          Boutique
        </span>
      </span>
    </span>
  );
}
