import { judithBoutique } from "@/content/site";
import type { Product } from "@/content/types";

/**
 * Construye el mensaje precargado de WhatsApp según `docs/brand/03-catalogo.md` §5.
 * Nunca simula un checkout; si el número real de WhatsApp de Judith aún está PENDIENTE,
 * devuelve `isPendingNumber: true` para que la interfaz abra el modal de vista previa
 * honesta con el mensaje exacto listo para copiar o probar.
 */
export function buildProductWhatsAppMessage(product: Product, selectedSize?: string): string {
  const code = product.id.toUpperCase();
  if (selectedSize) {
    return `Hola Judith, me interesa el *${product.name}* (${code}) en talla ${selectedSize}.\n¿Está disponible?`;
  }
  return `Hola Judith, me interesa el *${product.name}* (${code}).\n¿Me ayudas con la talla?`;
}

export function buildBespokeWhatsAppMessage(params: {
  occasion: string;
  targetDate: string;
  usualSize?: string;
  notes?: string;
}): string {
  const parts = [
    `Hola Judith, quiero cotizar una prenda *a medida*.`,
    `• Ocasión: ${params.occasion || "Por definir"}`,
    `• Fecha en que la necesito: ${params.targetDate || "Por definir"}`,
  ];
  if (params.usualSize) {
    parts.push(`• Talla habitual: ${params.usualSize}`);
  }
  if (params.notes?.trim()) {
    parts.push(`• Idea / detalles: ${params.notes.trim()}`);
  }
  parts.push(`¿Podemos conversar sobre la tela y el presupuesto?`);
  return parts.join("\n");
}

export function getWhatsAppUrl(message: string): {
  url: string | null;
  isPendingNumber: boolean;
  encodedMessage: string;
  rawMessage: string;
} {
  const encodedMessage = encodeURIComponent(message);
  const phone = judithBoutique.whatsappNumber?.replace(/\D/g, "");

  if (!phone) {
    return {
      url: null,
      isPendingNumber: true,
      encodedMessage,
      rawMessage: message,
    };
  }

  return {
    url: `https://wa.me/${phone}?text=${encodedMessage}`,
    isPendingNumber: false,
    encodedMessage,
    rawMessage: message,
  };
}
