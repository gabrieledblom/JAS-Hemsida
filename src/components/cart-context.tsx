"use client";

/*
  Varukorgens state. Ren React Context — ingen localStorage/sessionStorage,
  enligt kravspecen. Korgen lever så länge fliken är öppen.

  En rad identifieras av produkt + storlek + färg, så samma plagg i två
  storlekar blir två separata rader. Priserna slås alltid upp ur config —
  korgen lagrar aldrig egna belopp.
*/

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { config } from "@/config";
import { getProduct } from "@/lib/products";

export type CartLine = {
  productId: string;
  size: string;
  color: string;
  quantity: number;
};

type LineKey = Omit<CartLine, "quantity">;

type CartContextValue = {
  items: CartLine[];
  /** Antal plagg totalt — visas som badge i navigationen. */
  count: number;
  /** Varornas summa i kronor, före frakt. */
  subtotal: number;
  /** Fraktkostnad i kronor (0 när gränsen för fri frakt är passerad). */
  shipping: number;
  /** Kronor kvar till fri frakt, 0 när den redan är uppnådd. */
  toFreeShipping: number;
  total: number;
  isOpen: boolean;
  /** Senaste tillagda plagget, för uppläsning i skärmläsare. */
  announcement: string;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: LineKey, quantity?: number) => void;
  removeItem: (item: LineKey) => void;
  setQuantity: (item: LineKey, quantity: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

/** Två rader är samma om produkt, storlek och färg matchar. */
function sameLine(a: LineKey, b: LineKey) {
  return a.productId === b.productId && a.size === b.size && a.color === b.color;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((item: LineKey, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((line) => sameLine(line, item));
      if (existing) {
        return prev.map((line) =>
          sameLine(line, item)
            ? { ...line, quantity: line.quantity + quantity }
            : line,
        );
      }
      return [...prev, { ...item, quantity }];
    });

    const product = getProduct(item.productId);
    setAnnouncement(
      `${product?.name ?? "Plagget"} i storlek ${item.size} lades i varukorgen.`,
    );
    // Öppna korgen direkt — användaren får bekräftelse på att plagget kom med.
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((item: LineKey) => {
    setItems((prev) => prev.filter((line) => !sameLine(line, item)));
  }, []);

  const setQuantity = useCallback(
    (item: LineKey, quantity: number) => {
      if (quantity < 1) {
        removeItem(item);
        return;
      }
      setItems((prev) =>
        prev.map((line) =>
          sameLine(line, item) ? { ...line, quantity: Math.min(quantity, 99) } : line,
        ),
      );
    },
    [removeItem],
  );

  const totals = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    for (const line of items) {
      count += line.quantity;
      const product = getProduct(line.productId);
      if (product) subtotal += product.price * line.quantity;
    }

    const { fee, freeAbove } = config.shipping;
    const qualifies = subtotal >= freeAbove || subtotal === 0;
    const shipping = qualifies ? 0 : fee;
    const toFreeShipping = Math.max(0, freeAbove - subtotal);

    return { count, subtotal, shipping, toFreeShipping, total: subtotal + shipping };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      ...totals,
      isOpen,
      announcement,
      openCart,
      closeCart,
      addItem,
      removeItem,
      setQuantity,
    }),
    [items, totals, isOpen, announcement, openCart, closeCart, addItem, removeItem, setQuantity],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {/* Skärmläsare får besked när något läggs i korgen, utan att synas visuellt. */}
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart måste användas inom <CartProvider>");
  return ctx;
}
