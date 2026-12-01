"use client";
import { judithBoutique } from "@/content/site";

export function buildWhatsAppLink(message: string) {
  return `https://wa.me/${judithBoutique.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
