"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  RAIL_GARMENTS,
  SHOWCASE_PRODUCTS,
  type RailGarment,
} from "@/content/rail-data";
import { judithBoutique } from "@/content/site";

export interface BagLineItem {
  lineId: string;
  garment: RailGarment;
  size: string;
  quantity: number;
}

export interface OrderCustomerDetails {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: string;
  notes?: string;
}

interface BagContextValue {
  items: BagLineItem[];
  totalCount: number;
  subtotalCop: number;
  isOpen: boolean;
  startInCheckout: boolean;
  toastMessage: string | null;
  isCustomOrderOpen: boolean;
  customOrderPrefill: string;
  openBag: () => void;
  openCheckout: () => void;
  closeBag: () => void;
  openCustomOrder: (prefill?: string) => void;
  closeCustomOrder: () => void;
  addItem: (garment: RailGarment, size: string, quantity?: number) => void;
  buyNow: (garment: RailGarment, size: string, quantity?: number) => void;
  updateQuantity: (lineId: string, delta: number) => void;
  removeItem: (lineId: string) => void;
  clearBag: () => void;
  buildWhatsAppOrderUrl: (details?: OrderCustomerDetails) => string;
}

const BagContext = createContext<BagContextValue | null>(null);

const STORAGE_KEY = "judith_buti_3d_bag_v2";
const MAX_ITEM_QTY = 20;
const ALL_GARMENTS: RailGarment[] = [...RAIL_GARMENTS, ...SHOWCASE_PRODUCTS];

interface PersistedBagEntry {
  garmentId: string;
  size: string;
  quantity: number;
}

function readPersistedBag(): BagLineItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const restored: BagLineItem[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") continue;
      const rec = entry as Record<string, unknown>;
      const gId =
        typeof rec.garmentId === "string"
          ? rec.garmentId
          : typeof (rec.garment as Record<string, unknown> | undefined)
                ?.id === "string"
            ? ((rec.garment as Record<string, unknown>).id as string)
            : null;
      const size = typeof rec.size === "string" ? rec.size : null;
      const rawQty =
        typeof rec.quantity === "number" ? Math.floor(rec.quantity) : 0;
      if (!gId || !size || rawQty < 1) continue;

      const canonicalGarment = ALL_GARMENTS.find((g) => g.id === gId);
      if (!canonicalGarment) continue;
      const validVariant = canonicalGarment.variants.find(
        (v) => v.size === size && v.available
      );
      if (!validVariant) continue;

      restored.push({
        lineId: `${canonicalGarment.id}__${size}`,
        garment: canonicalGarment,
        size,
        quantity: Math.min(MAX_ITEM_QTY, rawQty),
      });
    }
    return restored;
  } catch {
    return [];
  }
}

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BagLineItem[]>([]);
  const hydratedRef = useRef(false);

  const [isOpen, setIsOpen] = useState(false);
  const [startInCheckout, setStartInCheckout] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isCustomOrderOpen, setIsCustomOrderOpen] = useState(false);
  const [customOrderPrefill, setCustomOrderPrefill] = useState("");

  useEffect(() => {
    const restored = readPersistedBag();
    hydratedRef.current = true;
    if (restored.length > 0) {
      queueMicrotask(() => setItems(restored));
    }
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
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

  const openBag = useCallback(() => {
    setStartInCheckout(false);
    setIsOpen(true);
  }, []);

  const openCheckout = useCallback(() => {
    setStartInCheckout(true);
    setIsOpen(true);
  }, []);

  const closeBag = useCallback(() => {
    setIsOpen(false);
    setStartInCheckout(false);
  }, []);

  const openCustomOrder = useCallback((prefill = "") => {
    setCustomOrderPrefill(prefill);
    setIsCustomOrderOpen(true);
  }, []);

  const closeCustomOrder = useCallback(() => {
    setIsCustomOrderOpen(false);
  }, []);

  const addItem = useCallback(
    (garment: RailGarment, size: string, quantity = 1) => {
      const safeAddQty = Math.max(
        1,
        Math.min(MAX_ITEM_QTY, Math.floor(quantity))
      );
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
      }, 3600);
    },
    []
  );

  const buyNow = useCallback(
    (garment: RailGarment, size: string, quantity = 1) => {
      addItem(garment, size, quantity);
      setStartInCheckout(true);
      setIsOpen(true);
    },
    [addItem]
  );

  const updateQuantity = useCallback((lineId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.lineId === lineId
            ? {
                ...item,
                quantity: Math.min(MAX_ITEM_QTY, item.quantity + delta),
              }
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

  const buildWhatsAppOrderUrl = useCallback(
    (details?: OrderCustomerDetails) => {
      const phone =
        judithBoutique.whatsappNumber?.replace(/\D/g, "") || "573000000000";
      if (items.length === 0) {
        const text = encodeURIComponent(
          "Hola Judith Buti, estoy viendo tu tienda web y me gustaría hacer un pedido."
        );
        return `https://wa.me/${phone}?text=${text}`;
      }

      const lines = items.map(
        (i, idx) =>
          `${idx + 1}. *${i.garment.title}* (${i.garment.colorLabel}) · Talla: *${i.size}* · Cant: ${i.quantity} · $${(
            i.garment.priceAmount * i.quantity
          ).toLocaleString("es-CO")} COP`
      );

      const messageParts = [
        `Hola Judith Buti, quiero confirmar este pedido desde la tienda web:`,
        "",
        ...lines,
        "",
        `*Total estimado:* $${subtotalCop.toLocaleString("es-CO")} COP`,
      ];

      if (details) {
        messageParts.push("");
        messageParts.push(`*Datos del pedido:*`);
        if (details.fullName.trim()) {
          messageParts.push(`• Nombre: ${details.fullName.trim()}`);
        }
        if (details.phone.trim()) {
          messageParts.push(`• Contacto: ${details.phone.trim()}`);
        }
        if (details.city.trim()) {
          messageParts.push(`• Ciudad: ${details.city.trim()}`);
        }
        if (details.address.trim()) {
          messageParts.push(`• Dirección / Entrega: ${details.address.trim()}`);
        }
        if (details.paymentMethod.trim()) {
          messageParts.push(`• Medio de pago: ${details.paymentMethod.trim()}`);
        }
        if (details.notes?.trim()) {
          messageParts.push(`• Notas / Medidas: ${details.notes.trim()}`);
        }
      }

      messageParts.push("");
      messageParts.push(
        "Quedo atenta para confirmar disponibilidad y concretar el pago."
      );

      return `https://wa.me/${phone}?text=${encodeURIComponent(
        messageParts.join("\n")
      )}`;
    },
    [items, subtotalCop]
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      subtotalCop,
      isOpen,
      startInCheckout,
      toastMessage,
      isCustomOrderOpen,
      customOrderPrefill,
      openBag,
      openCheckout,
      closeBag,
      openCustomOrder,
      closeCustomOrder,
      addItem,
      buyNow,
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
      startInCheckout,
      toastMessage,
      isCustomOrderOpen,
      customOrderPrefill,
      openBag,
      openCheckout,
      closeBag,
      openCustomOrder,
      closeCustomOrder,
      addItem,
      buyNow,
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
