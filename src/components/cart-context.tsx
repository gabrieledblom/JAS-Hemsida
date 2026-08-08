"use client";

/*
  Varukorgens state. Ren React Context — ingen localStorage/sessionStorage,
  helt enligt kravspecen. Korgen lever så länge fliken är öppen.

  En rad i korgen identifieras av produkt + storlek + färg, så samma plagg
  i två storlekar blir två separata rader.
*/

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getProduct } from "@/lib/products";

export type CartItem = {
  productId: string;
  size: string;
  color: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  /** Antal plagg totalt (summan av quantity) — visas som badge i nav. */
  count: number;
  /** Totalsumma i kronor, beräknad från config-priserna. */
  total: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (item: Omit<CartItem, "quantity">) => void;
  setQuantity: (item: Omit<CartItem, "quantity">, quantity: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

/** Två rader räknas som samma om produkt, storlek och färg matchar. */
function sameLine(a: Omit<CartItem, "quantity">, b: Omit<CartItem, "quantity">) {
  return a.productId === b.productId && a.size === b.size && a.color === b.color;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((item: Omit<CartItem, "quantity">) => {
    setItems((prev) => {
      const existing = prev.find((line) => sameLine(line, item));
      if (existing) {
        return prev.map((line) =>
          sameLine(line, item) ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    // Öppna korgen direkt så användaren får bekräftelse på att plagget lades till.
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((item: Omit<CartItem, "quantity">) => {
    setItems((prev) => prev.filter((line) => !sameLine(line, item)));
  }, []);

  const setQuantity = useCallback(
    (item: Omit<CartItem, "quantity">, quantity: number) => {
      if (quantity < 1) {
        removeItem(item);
        return;
      }
      setItems((prev) =>
        prev.map((line) => (sameLine(line, item) ? { ...line, quantity } : line)),
      );
    },
    [removeItem],
  );

  const { count, total } = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const line of items) {
      count += line.quantity;
      // Priset slås alltid upp i config — korgen lagrar aldrig egna priser.
      const product = getProduct(line.productId);
      if (product) total += product.price * line.quantity;
    }
    return { count, total };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      count,
      total,
      isOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      setQuantity,
    }),
    [items, count, total, isOpen, openCart, closeCart, addItem, removeItem, setQuantity],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart måste användas inom <CartProvider>");
  return ctx;
}
