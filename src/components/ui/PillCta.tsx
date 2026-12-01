"use client";

import Link from "next/link";

type Props = {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  className?: string;
};

export function PillCta({ label, href, onClick, variant = "primary", className = "" }: Props) {
  const cls = `${variant === "primary" ? "btn-primary" : "btn-secondary"} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        <span>{label}</span>
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      <span>{label}</span>
    </button>
  );
}
