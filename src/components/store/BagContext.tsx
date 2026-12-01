"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { RAIL_GARMENTS, type RailGarment } from "@/content/rail-data";
import { judithBoutique } from "@/content/site";

export interface BagLineItem {
  lineId: string;
  garment: RailGarment;
  size: string;
  quantity: number;
}

interface BagContextValue {
  items: BagLineItem[];
  totalCount: number;
  subtotalCop: number;
  freeShippingThresholdCop: number;
  isOpen: boolean;
  toastMessage: string | null;
  openBag: () => void;
  closeBag: () => void;
  addItem: (garment: RailGarment, size: string, quantity?: number) => void;
  updateQuantity: (lineId: string, delta: number) => void;
  removeItem: (lineId: string) => void;
  clearBag: () => void;
  buildWhatsAppOrderUrl: () => string;
}

const BagContext = createContext<BagContextValue | null>(null);

const STORAGE_KEY = "judith_buti_3d_bag_v2";
const FREE_SHIPPING_COP = 300000;
const MAX_ITEM_QTY = 20;

interface PersistedBagEntry {
  garmentId: string;
  size: string;
  quantity: number;
}

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BagLineItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const restored: BagLineItem[] = [];
          for (const entry of parsed) {
            if (!entry || typeof entry !== "object") continue;
            const rec = entry as Record<string, unknown>;
            const gId =
              typeof rec.garmentId === "string"
                ? rec.garmentId
                : typeof (rec.garment as Record<string, unknown> | undefined)?.id === "string"
                  ? ((rec.garment as Record<string, unknown>).id as string)
                  : null;
            const size = typeof rec.size === "string" ? rec.size : null;
            const rawQty = typeof rec.quantity === "number" ? Math.floor(rec.quantity) : 0;
            if (!gId || !size || rawQty < 1) continue;

            const canonicalGarment = RAIL_GARMENTS.find((g) => g.id === gId);
            if (!canonicalGarment) continue;
            const validVariant = canonicalGarment.variants.find(
              (v) => v.size === size && v.available
            );
            if (!validVariant) continue;

            const safeQty = Math.min(MAX_ITEM_QTY, rawQty);
            restored.push({
              lineId: `${canonicalGarment.id}__${size}`,
              garment: canonicalGarment,
              size,
              quantity: safeQty,
            });
          }
          return restored;
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const compact: PersistedBagEntry[] = items.map((item) => ({
        garmentId: item.garment.id,
        size: item.size,
        quantity: item.quantity,
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore
    }
  }, [items]);

  const openBag = useCallback(() => setIsOpen(true), []);
  const closeBag = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (garment: RailGarment, size: string, quantity = 1) => {
      const safeAddQty = Math.max(1, Math.min(MAX_ITEM_QTY, Math.floor(quantity)));
      const lineId = `${garment.id}__${size}`;
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.lineId === lineId);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = {
            ...copy[idx],
            quantity: Math.min(MAX_ITEM_QTY, copy[idx].quantity + safeAddQty),
          };
          return copy;
        }
        return [...prev, { lineId, garment, size, quantity: safeAddQty }];
      });

      setToastMessage(`${garment.title} (${size}) añadido a tu bolsa`);
      window.setTimeout(() => {
        setToastMessage((curr) =>
          curr?.includes(garment.title) ? null : curr
        );
      }, 3800);
    },
    []
  );

  const updateQuantity = useCallback((lineId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.lineId === lineId
            ? { ...item, quantity: Math.min(MAX_ITEM_QTY, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((lineId: string) => {
    setItems((prev) => prev.filter((item) => item.lineId !== lineId));
  }, []);

  const clearBag = useCallback(() => setItems([]), []);

  const totalCount = useMemo(
    () => items.reduce((acc, i) => acc + i.quantity, 0),
    [items]
  );

  const subtotalCop = useMemo(
    () =>
      items.reduce(
        (acc, i) => acc + i.garment.priceAmount * i.quantity,
        0
      ),
    [items]
  );

  const buildWhatsAppOrderUrl = useCallback(() => {
    const phone = judithBoutique.whatsappNumber?.replace(/\D/g, "") || "573000000000";
    if (items.length === 0) {
      const text = encodeURIComponent(
        "Hola Judith, estoy recorriendo el perchero 3D de tu tienda web en Mingueo y quiero hacerte una consulta."
      );
      return `https://wa.me/${phone}?text=${text}`;
    }

    const lines = items.map(
      (i, idx) =>
        `${idx + 1}. *${i.garment.title} ${i.garment.colorLabel}* (${i.garment.id.toUpperCase()}) · Talla: *${i.size}* · Cant: ${i.quantity} · $${(
          i.garment.priceAmount * i.quantity
        ).toLocaleString("es-CO")} COP`
    );

    const shippingNote =
      subtotalCop >= FREE_SHIPPING_COP
        ? "¡Aplica para Envío Nacional Gratis!"
        : "Entrega en Mingueo / Dibulla o envío nacional";

    const fullMessage = [
      `Hola Judith, armé este pedido desde el *Perchero 3D de Judith Buti (Mingueo, Dibulla)*:`,
      "",
      ...lines,
      "",
      `*Subtotal:* $${subtotalCop.toLocaleString("es-CO")} COP`,
      `*Envío:* ${shippingNote}`,
      "",
      `¿Me confirmas disponibilidad para coordinar el pago y la entrega?`,
    ].join("\n");

    return `https://wa.me/${phone}?text=${encodeURIComponent(fullMessage)}`;
  }, [items, subtotalCop]);

  const value = useMemo(
    () => ({
      items,
      totalCount,
      subtotalCop,
      freeShippingThresholdCop: FREE_SHIPPING_COP,
      isOpen,
      toastMessage,
      openBag,
      closeBag,
      addItem,
      updateQuantity,
      removeItem,
      clearBag,
      buildWhatsAppOrderUrl,
    }),
    [
      items,
      totalCount,
      subtotalCop,
      isOpen,
      toastMessage,
      openBag,
      closeBag,
      addItem,
      updateQuantity,
      removeItem,
      clearBag,
      buildWhatsAppOrderUrl,
    ]
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) {
    throw new Error("useBag debe usarse dentro de un BagProvider");
  }
  return ctx;
}
