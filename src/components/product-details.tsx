"use client";

/*
  Produktdetalj.

  Mobil:   bild överst, info under, och en sticky köpknapp i underkant som
           dyker upp först när den vanliga knappen scrollat ur bild.
  Desktop: 12-kolumnersgrid, bilder 7 kolumner och infon 5 som följer med
           vid scroll (sticky).

  Färgen är förvald, storleken måste väljas aktivt. Försöker man lägga i
  korgen utan storlek visas ett fel direkt vid storleksväljaren och fokus
  flyttas dit.
*/

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CaretDown, Minus, Plus } from "@phosphor-icons/react";
import type { Product } from "@/config";
import { useCart } from "@/components/cart-context";
import { formatPrice } from "@/lib/format";

/** Måtten i storleksguiden, i centimeter. */
const SIZE_CHART: Record<string, [string, string, string]> = {
  XS: ["46", "64", "60"],
  S: ["49", "66", "62"],
  M: ["52", "68", "64"],
  L: ["55", "70", "66"],
  XL: ["58", "72", "68"],
};

export function ProductDetails({ product }: { product: Product }) {
  const { addItem } = useCart();
  const reduceMotion = useReducedMotion();

  const [selectedSize, setSelectedSize] = useState<string | null>(
    // Finns bara en storlek är valet redan gjort.
    product.sizes.length === 1 ? product.sizes[0] : null,
  );
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const sizeGroupRef = useRef<HTMLDivElement>(null);
  const buyButtonRef = useRef<HTMLButtonElement>(null);

  // Sticky mobilknapp: visas när den riktiga knappen lämnat vyn.
  useEffect(() => {
    const el = buyButtonRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Raden ska bara dyka upp nar man har scrollat FORBI den riktiga
        // knappen. Ligger knappen fortfarande nedanfor vyn (hogst upp pa
        // sidan) vore raden bade overflodig och skulle tacka brodtexten.
        const passerad = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        setShowStickyBar(passerad);
      },
      { rootMargin: "0px 0px -80px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function handleAddToCart() {
    if (!selectedSize) {
      setSizeError(true);
      sizeGroupRef.current?.querySelector("button")?.focus();
      return;
    }
    addItem({ productId: product.id, size: selectedSize, color: selectedColor }, quantity);
  }

  const fadeUp = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { type: "spring" as const, stiffness: 95, damping: 19, delay },
  });

  const chartSizes = product.sizes.filter((s) => s in SIZE_CHART);

  return (
    <>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12">
        {/* ── Bilder ── */}
        <motion.div {...fadeUp(0.04)} className="md:col-span-7">
          <div className="relative aspect-[3/4] overflow-hidden rounded-card bg-accent">
            <Image
              src={product.images[activeImage] ?? product.images[0]}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 58vw"
              className="object-cover"
            />
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`Visa bild ${i + 1} av ${product.images.length}`}
                  aria-current={activeImage === i}
                  className={`relative aspect-[3/4] w-20 overflow-hidden rounded-field bg-accent transition-opacity ${
                    activeImage === i ? "ring-2 ring-primary" : "opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* ── Info ── */}
        <motion.div {...fadeUp(0.12)} className="md:col-span-5">
          <div className="md:sticky md:top-24">
            <h1 className="display text-[clamp(1.9rem,7vw,2.6rem)]">{product.name}</h1>
            <p className="mt-3 text-xl font-bold tabular-nums">{formatPrice(product.price)}</p>
            <p className="mt-5 max-w-[52ch] text-sm leading-relaxed opacity-70">{product.description}</p>

            {/* Färg */}
            <div className="mt-8">
              <p className="label-wide mb-3">
                Färg: <span className="opacity-75">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Välj färg">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    aria-pressed={selectedColor === color}
                    className={`rounded-full border px-5 py-2.5 text-sm transition-colors ${
                      selectedColor === color
                        ? "border-primary bg-primary text-surface"
                        : "hairline hover:bg-accent"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Storlek */}
            <div className="mt-6">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <p className="label-wide">Storlek</p>
                {chartSizes.length > 0 && (
                  <a href="#storleksguide" className="text-xs underline underline-offset-4 opacity-75 hover:opacity-100">
                    Storleksguide
                  </a>
                )}
              </div>
              <div ref={sizeGroupRef} className="flex flex-wrap gap-2" role="group" aria-label="Välj storlek">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size);
                      setSizeError(false);
                    }}
                    aria-pressed={selectedSize === size}
                    className={`min-w-12 rounded-full border px-4 py-2.5 text-sm transition-colors ${
                      selectedSize === size
                        ? "border-primary bg-primary text-surface"
                        : "hairline hover:bg-accent"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && (
                <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">
                  Välj en storlek först.
                </p>
              )}
            </div>

            {/* Antal + köp */}
            <div className="mt-8 flex gap-3">
              <div className="hairline flex items-center rounded-full border" role="group" aria-label="Antal">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Minska antal"
                  className="rounded-l-full p-3.5 transition-colors hover:bg-accent disabled:opacity-30"
                >
                  <Minus size={14} aria-hidden />
                </button>
                <span className="min-w-8 text-center text-sm tabular-nums" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  disabled={quantity >= 99}
                  aria-label="Öka antal"
                  className="rounded-r-full p-3.5 transition-colors hover:bg-accent disabled:opacity-30"
                >
                  <Plus size={14} aria-hidden />
                </button>
              </div>

              <button
                ref={buyButtonRef}
                type="button"
                onClick={handleAddToCart}
                className="label-wide flex-1 rounded-full bg-primary py-4 text-surface transition-opacity hover:opacity-85"
              >
                Lägg i varukorg
              </button>
            </div>

            <p className="mt-4 text-xs opacity-70">
              Fri frakt över 800 kr. 30 dagars öppet köp. Betalning via Stripe.
            </p>

            {/* Dragspel med detaljer */}
            <div className="hairline mt-8 border-t">
              <Disclosure title="Material och skötsel" defaultOpen>
                <ul className="space-y-1.5">
                  {product.details.map((d) => (
                    <li key={d} className="flex gap-2.5">
                      <span aria-hidden className="opacity-40">
                        ·
                      </span>
                      {d}
                    </li>
                  ))}
                </ul>
              </Disclosure>

              {chartSizes.length > 0 && (
                <Disclosure title="Storleksguide" id="storleksguide">
                  <table className="w-full text-left">
                    <caption className="sr-only">Mått i centimeter per storlek</caption>
                    <thead>
                      <tr className="label-wide opacity-70">
                        <th scope="col" className="pb-2 font-semibold">Storlek</th>
                        <th scope="col" className="pb-2 font-semibold">Bredd</th>
                        <th scope="col" className="pb-2 font-semibold">Längd</th>
                        <th scope="col" className="pb-2 font-semibold">Ärm</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {chartSizes.map((s) => (
                        <tr key={s}>
                          <th scope="row" className="py-1 font-semibold">{s}</th>
                          {SIZE_CHART[s].map((v, i) => (
                            <td key={i} className="py-1 opacity-70">{v} cm</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Disclosure>
              )}

              <Disclosure title="Frakt och retur">
                <p>
                  Skickas inom ett dygn från Stockholm. Fri frakt över 800 kr, annars 59 kr. Du har 30
                  dagars öppet köp och returfrakten är kostnadsfri inom Sverige.
                </p>
              </Disclosure>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Sticky köpknapp på mobil */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { y: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
            transition={reduceMotion ? { duration: 0.15 } : { type: "spring", stiffness: 320, damping: 34 }}
            className="hairline fixed inset-x-0 bottom-0 z-30 border-t bg-surface/95 px-4 py-3 backdrop-blur-xl md:hidden"
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{product.name}</p>
                <p className="text-xs tabular-nums opacity-60">
                  {formatPrice(product.price * quantity)}
                  {selectedSize ? ` · ${selectedSize}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                className="label-wide shrink-0 rounded-full bg-primary px-6 py-3.5 text-surface transition-opacity hover:opacity-85"
              >
                Lägg i varukorg
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Enkelt dragspel byggt på <details>, så det fungerar även utan JavaScript. */
function Disclosure({
  title,
  children,
  defaultOpen = false,
  id,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  id?: string;
}) {
  return (
    <details id={id} open={defaultOpen} className="hairline group border-b">
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <CaretDown
          size={16}
          aria-hidden
          className="shrink-0 opacity-50 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="pb-5 text-sm leading-relaxed opacity-70">{children}</div>
    </details>
  );
}
