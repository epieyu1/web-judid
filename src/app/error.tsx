"use client";

import Link from "next/link";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-6 text-center text-[#151412]">
      <p className="eyebrow">Error temporal</p>
      <h1 className="display-m mt-3">Algo no cargó bien</h1>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={reset} className="btn-primary">Reintentar</button>
        <Link href="/" className="btn-secondary">Volver al inicio</Link>
      </div>
    </div>
  );
}
