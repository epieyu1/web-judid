"use client";

import Link from "next/link";

type Props = {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  showDot?: boolean;
  className?: string;
};

export function PillCta({
  label,
  href,
  onClick,
  variant = "primary",
  showDot = false,
  className = "",
}: Props) {
  const cls = `btn-roll ${variant === "secondary" ? "btn-roll--secondary" : ""} ${className}`;
  const inner = (
    <>
      {showDot && <span aria-hidden="true" className="btn-roll__dot" />}
      <span className="btn-roll__mask">
        <span className="btn-roll__line">{label}</span>
        <span aria-hidden="true" className="btn-roll__line btn-roll__line--ghost">
          {label}
        </span>
      </span>
      <span aria-hidden="true" className="btn-roll__arrow">
        <svg viewBox="0 0 16 16" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M4 12 12 4M6 4h6v6" />
        </svg>
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}
