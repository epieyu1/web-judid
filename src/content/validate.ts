import { products, looks } from "./products";
import { isPublishable, type Product, type Look } from "./types";

/**
 * Validador de contenido (boutique-content-model skill).
 * - Verifica que no exista `lorem ipsum`, productos sin imagen ni referencias cruzadas a Dylin.
 * - Si `requirePublishable` es true (modo publicación comercial definitiva),
 *   BLOQUEA el build si existen fixtures `DEMO`, si el catálogo real está vacío
 *   o si algún producto real tiene datos `PENDIENTE`.
 */
export function validateCatalogList(
  productList: Product[],
  lookList: Look[],
  {
    requirePublishable = process.env.JUDITH_PUBLISH_MODE === "production-live",
  }: { requirePublishable?: boolean } = {}
) {
  const errors: string[] = [];
  const pending: string[] = [];

  for (const p of productList) {
    if (p.boutique !== "judith") {
      errors.push(`${p.id}: boutique inválida (${p.boutique}). Prohibido mezclar marcas.`);
    }
    if (!p.images.length) errors.push(`${p.id}: sin imágenes`);
    for (const img of p.images) {
      if (/dylin/i.test(img.src)) {
        errors.push(`${p.id}: imagen de Dylin detectada en Judith (${img.src})`);
      }
    }
    if (!p.description?.trim()) errors.push(`${p.id}: sin descripción`);
    if (p.description && /lorem|ipsum/i.test(p.description)) {
      errors.push(`${p.id}: contiene lorem ipsum`);
    }
    if (p.isDemoFixture && requirePublishable) {
      errors.push(
        `${p.id}: fixture DEMO detectado en modo publicación comercial (JUDITH_PUBLISH_MODE=production-live).`
      );
    }
    if (!p.price) pending.push(`${p.id}: precio PENDIENTE`);
    if (!p.sizes?.length) pending.push(`${p.id}: tallas PENDIENTES`);
    if (requirePublishable && !isPublishable(p)) {
      errors.push(`${p.id}: no cumple PublishableProduct para publicación real.`);
    }
  }

  for (const l of lookList) {
    if (l.productIds.length && l.productIds.length !== 3) {
      errors.push(`${l.id}: un rail comprable exige exactamente 3 productos`);
    }
    for (const id of l.productIds) {
      if (!productList.some((p) => p.id === id)) {
        errors.push(`${l.id}: referencia a producto inexistente ${id}`);
      }
    }
    if (!l.image) errors.push(`${l.id}: falta imagen de escena`);
    if (l.image && /dylin/i.test(l.image.src)) {
      errors.push(`${l.id}: imagen de Dylin detectada en hero de Judith`);
    }
    if (l.isDemoFixture && requirePublishable) {
      errors.push(`${l.id}: look DEMO detectado en modo publicación comercial.`);
    }
  }

  if (requirePublishable && productList.length === 0) {
    errors.push(
      "Catálogo real vacío: no se puede publicar en modo comercial sin confirmar productos reales con Judith."
    );
  }

  if (errors.length) {
    throw new Error(`Validación de contenido falló:\n- ${errors.join("\n- ")}`);
  }

  if (pending.length && requirePublishable) {
    throw new Error(`Datos PENDIENTES bloquean publicación:\n- ${pending.join("\n- ")}`);
  }

  return { valid: true, pendingCount: pending.length, pending };
}

export function validateContent() {
  return validateCatalogList(products, looks);
}
