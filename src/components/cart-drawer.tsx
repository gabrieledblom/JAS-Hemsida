"use client";

/*
  Varukorg som slide-over/drawer (ingen egen sida).
  - Glider in från höger med spring-fysik (framer-motion).
  - Mobil: full bredd. Desktop: max 28rem.
  - Checkout-knappen anropar /api/checkout och skickar användaren
    vidare till Stripes betalsida.
*/

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Bag, Minus, Plus, X } from "@phosphor-icons/react";
import { useCart } from "@/components/cart-context";
import { getProduct } from "@/lib/products";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const { items, total, isOpen, closeCart, removeItem, setQuantity } = useCart();
  const reduceMotion = useReducedMotion();

  // Checkout-anropets tillstånd: knappen visar laddning och ev. fel inline.
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Lås sidans scroll när drawern är öppen och stäng med Escape.
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeCart]);

  async function handleCheckout() {
    setIsCheckingOut(true);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Endast id/storlek/färg/antal skickas — priserna slås upp
        // på servern från config.ts, aldrig från klienten.
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "Något gick fel. Försök igen.");
      }
      window.location.href = data.url;
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Något gick fel. Försök igen.");
      setIsCheckingOut(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Mörk överlagring bakom drawern — klick stänger. */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/40"
            aria-hidden
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Varukorg"
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={
              reduceMotion
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 320, damping: 34 }
            }
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-surface shadow-2xl"
          >
            {/* Rubrikrad */}
            <div className="hairline flex items-center justify-between border-b px-5 py-4">
              <h2 className="display text-base">Varukorg</h2>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Stäng varukorgen"
                className="rounded-full p-2 transition-colors hover:bg-accent"
              >
                <X size={20} aria-hidden />
              </button>
            </div>

            {items.length === 0 ? (
              /* Tomt läge: visa vägen framåt, inte bara "tomt". */
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <Bag size={44} className="opacity-25" aria-hidden />
                <p className="text-sm opacity-60">Din varukorg är tom.</p>
                <button
                  type="button"
                  onClick={closeCart}
                  className="label-wide rounded-full bg-primary px-6 py-3 text-surface transition-opacity hover:opacity-85"
                >
                  Fortsätt handla
                </button>
              </div>
            ) : (
              <>
                {/* Rader */}
                <ul className="flex-1 overflow-y-auto px-5 py-4">
                  {items.map((line) => {
                    const product = getProduct(line.productId);
                    if (!product) return null;
                    const lineKey = `${line.productId}-${line.size}-${line.color}`;
                    return (
                      <li key={lineKey} className="flex gap-4 py-4 first:pt-0">
                        <div className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-lg bg-accent">
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-sm font-semibold">{product.name}</p>
                            <button
                              type="button"
                              onClick={() => removeItem(line)}
                              aria-label={`Ta bort ${product.name} ur varukorgen`}
                              className="rounded-full p-1 opacity-50 transition-opacity hover:opacity-100"
                            >
                              <X size={16} aria-hidden />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs opacity-60">
                            {line.color} / {line.size}
                          </p>

                          <div className="mt-auto flex items-center justify-between pt-2">
                            {/* Antal-väljare */}
                            <div className="hairline flex items-center rounded-full border">
                              <button
                                type="button"
                                onClick={() => setQuantity(line, line.quantity - 1)}
                                aria-label="Minska antal"
                                className="p-2 transition-colors hover:bg-accent rounded-l-full"
                              >
                                <Minus size={14} aria-hidden />
                              </button>
                              <span className="min-w-6 text-center text-sm tabular-nums">
                                {line.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQuantity(line, line.quantity + 1)}
                                aria-label="Öka antal"
                                className="p-2 transition-colors hover:bg-accent rounded-r-full"
                              >
                                <Plus size={14} aria-hidden />
                              </button>
                            </div>
                            <p className="text-sm font-semibold tabular-nums">
                              {formatPrice(product.price * line.quantity)}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* Summering + checkout */}
                <div className="hairline border-t px-5 py-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm opacity-60">Summa</p>
                    <p className="text-lg font-bold tabular-nums">{formatPrice(total)}</p>
                  </div>
                  <p className="mt-1 text-xs opacity-50">Frakt beräknas i kassan.</p>

                  {checkoutError && (
                    <p role="alert" className="mt-3 text-sm text-red-700">
                      {checkoutError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={isCheckingOut}
                    className="label-wide mt-4 w-full rounded-full bg-primary py-4 text-surface transition-opacity hover:opacity-85 disabled:opacity-50"
                  >
                    {isCheckingOut ? "Skickar till kassan…" : "Till kassan"}
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
