import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-6 text-center text-[#151412]">
      <p className="eyebrow">404</p>
      <h1 className="display-l mt-3">Página no encontrada</h1>
      <Link href="/" className="btn-primary mt-6">Volver al perchero</Link>
    </div>
  );
}
