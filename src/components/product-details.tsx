"use client";

/*
  Produktdetalj — klientkomponent för storleks-/färgval och "lägg i varukorg".
  Mobil: bild överst, info under. Desktop: 12-kolumners grid där bilderna
  tar 7 kolumner och infon 5, med infon "sticky" så den följer med vid scroll.

  Valideringen är inline: färgen förväljs (första färgen), storlek måste
  användaren aktivt välja — försöker man lägga i korgen utan storlek visas
  ett tydligt felmeddelande vid storleksväljaren.
*/

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import type { Product } from "@/config";
import { useCart } from "@/components/cart-context";
import { formatPrice } from "@/lib/format";

export function ProductDetails({ product }: { product: Product }) {
  const { addItem } = useCart();
  const reduceMotion = useReducedMotion();

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [sizeError, setSizeError] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  function handleAddToCart() {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    addItem({ productId: product.id, size: selectedSize, color: selectedColor });
  }

  const fadeUp = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { type: "spring" as const, stiffness: 90, damping: 18, delay },
  });

  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-24 pt-24 sm:px-8 md:pt-32">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12">
        {/* ── Bilder ── */}
        <motion.div {...fadeUp(0.05)} className="md:col-span-7">
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-accent">
            <Image
              src={product.images[activeImage] ?? product.images[0]}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 58vw"
              className="object-cover"
            />
          </div>

          {/* Miniatyrer visas bara när produkten har fler än en bild. */}
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`Visa bild ${i + 1}`}
                  aria-current={activeImage === i}
                  className={`relative aspect-[3/4] w-20 overflow-hidden rounded-lg bg-accent transition-opacity ${
                    activeImage === i ? "ring-2 ring-primary" : "opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* ── Info — sticky på desktop ── */}
        <motion.div {...fadeUp(0.15)} className="md:col-span-5">
          <div className="md:sticky md:top-28">
            <h1 className="display text-3xl sm:text-4xl">{product.name}</h1>
            <p className="mt-3 text-xl font-semibold tabular-nums">{formatPrice(product.price)}</p>
            <p className="mt-5 max-w-[55ch] text-sm leading-relaxed opacity-70">
              {product.description}
            </p>

            {/* Färgval — första färgen är förvald. */}
            <fieldset className="mt-8">
              <legend className="label-wide mb-3">Färg: {selectedColor}</legend>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    aria-pressed={selectedColor === color}
                    className={`rounded-full border px-5 py-2.5 text-sm transition-colors ${
                      selectedColor === color
                        ? "border-primary bg-primary text-surface"
                        : "hairline hover:border-primary"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Storleksval — kräver aktivt val, med inline-fel. */}
            <fieldset className="mt-6">
              <legend className="label-wide mb-3">Storlek</legend>
              <div className="flex flex-wrap gap-2">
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
                        : "hairline hover:border-primary"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && (
                <p role="alert" className="mt-3 text-sm text-red-700">
                  Välj en storlek först.
                </p>
              )}
            </fieldset>

            <button
              type="button"
              onClick={handleAddToCart}
              className="label-wide mt-8 w-full rounded-full bg-primary py-4 text-surface transition-opacity hover:opacity-85"
            >
              Lägg i varukorg
            </button>

            <p className="mt-4 text-xs opacity-50">
              Fri retur inom 30 dagar. Betalning hanteras säkert via Stripe.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
