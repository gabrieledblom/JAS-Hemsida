"use client";

/*
  Varukorg som slide-over (ingen egen sida).
  · Glider in från höger med spring-fysik, full bredd på mobil.
  · Fokus fångas i panelen så länge den är öppen och återlämnas vid stängning.
  · Mätare visar hur långt det är kvar till fri frakt.
  · Kassaknappen anropar /api/checkout och skickar vidare till Stripe.
*/

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Bag, Minus, Plus, X } from "@phosphor-icons/react";
import { useCart } from "@/components/cart-context";
import { getProduct } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { config } from "@/config";

export function CartDrawer() {
  const { items, subtotal, shipping, toFreeShipping, total, isOpen, closeCart, removeItem, setQuantity } =
    useCart();
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Lås sidans scroll, fånga fokus i panelen och stäng med Escape.
  useEffect(() => {
    if (!isOpen) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );

    // Flytta fokus in i panelen när den öppnas.
    requestAnimationFrame(() => focusables()[0]?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeCart();
        return;
      }
      if (e.key !== "Tab") return;
      const list = focusables();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      // Tabba runt i en loop istället för ut ur panelen.
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      returnFocusRef.current?.focus();
    };
  }, [isOpen, closeCart]);

  async function handleCheckout() {
    setIsCheckingOut(true);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Endast id/storlek/färg/antal skickas — priserna slås upp på servern.
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error ?? "Något gick fel. Försök igen.");
      window.location.href = data.url;
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Något gick fel. Försök igen.");
      setIsCheckingOut(false);
    }
  }

  // Hur full fraktmätaren är, 0–1.
  const freeShippingProgress = Math.min(1, subtotal / config.shipping.freeAbove);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/50"
            aria-hidden
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Varukorg"
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={reduceMotion ? { duration: 0.15 } : { type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-surface shadow-2xl"
          >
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
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <Bag size={44} className="opacity-25" aria-hidden />
                <p className="text-sm opacity-60">Din varukorg är tom.</p>
                <button
                  type="button"
                  onClick={closeCart}
                  className="label-wide rounded-full bg-primary px-6 py-3.5 text-surface transition-opacity hover:opacity-85"
                >
                  Fortsätt handla
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y overflow-y-auto px-5 [&>li]:border-[color-mix(in_srgb,var(--primary)_12%,transparent)]">
                  {items.map((line) => {
                    const product = getProduct(line.productId);
                    if (!product) return null;
                    return (
                      <li key={`${line.productId}-${line.size}-${line.color}`} className="flex gap-4 py-4">
                        <div className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-field bg-accent">
                          <Image src={product.images[0]} alt="" fill sizes="80px" className="object-cover" />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-sm font-semibold">{product.name}</p>
                            <button
                              type="button"
                              onClick={() => removeItem(line)}
                              aria-label={`Ta bort ${product.name}, ${line.color}, storlek ${line.size} ur varukorgen`}
                              className="rounded-full p-1 opacity-60 transition-opacity hover:opacity-100"
                            >
                              <X size={16} aria-hidden />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs opacity-60">
                            {line.color} / {line.size}
                          </p>

                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="hairline flex items-center rounded-full border">
                              <button
                                type="button"
                                onClick={() => setQuantity(line, line.quantity - 1)}
                                aria-label={`Minska antal ${product.name}`}
                                className="rounded-l-full p-2 transition-colors hover:bg-accent"
                              >
                                <Minus size={14} aria-hidden />
                              </button>
                              <span className="min-w-6 text-center text-sm tabular-nums">{line.quantity}</span>
                              <button
                                type="button"
                                onClick={() => setQuantity(line, line.quantity + 1)}
                                aria-label={`Öka antal ${product.name}`}
                                className="rounded-r-full p-2 transition-colors hover:bg-accent"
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

                <div className="hairline border-t px-5 py-4">
                  {/* Fraktmätare: konkret besked om vad som återstår till fri frakt. */}
                  <p className="text-xs">
                    {toFreeShipping > 0 ? (
                      <>
                        Handla för <strong>{formatPrice(toFreeShipping)}</strong> till så bjuder vi på frakten.
                      </>
                    ) : (
                      <strong>Fri frakt uppnådd.</strong>
                    )}
                  </p>
                  <div
                    className="mt-2 h-1 overflow-hidden rounded-full bg-accent"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={config.shipping.freeAbove}
                    aria-valuenow={Math.min(subtotal, config.shipping.freeAbove)}
                    aria-label="Väg till fri frakt"
                  >
                    <motion.div
                      className="h-full rounded-full bg-pop"
                      initial={false}
                      animate={{ width: `${freeShippingProgress * 100}%` }}
                      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 24 }}
                    />
                  </div>

                  <dl className="mt-4 space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <dt className="opacity-60">Delsumma</dt>
                      <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="opacity-60">Frakt</dt>
                      <dd className="tabular-nums">{shipping === 0 ? "Fri" : formatPrice(shipping)}</dd>
                    </div>
                    <div className="hairline flex justify-between border-t pt-2 text-base font-bold">
                      <dt>Summa</dt>
                      <dd className="tabular-nums">{formatPrice(total)}</dd>
                    </div>
                  </dl>

                  {checkoutError && (
                    <p role="alert" className="mt-3 rounded-field bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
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
                  <p className="mt-3 text-center text-[11px] opacity-70">
                    Säker betalning via Stripe. Kort, Klarna och Apple Pay.
                  </p>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
