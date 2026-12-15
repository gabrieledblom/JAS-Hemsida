"use client";

/*
  Köppanelen som öppnas från klädstången.

  Plagget glider från stången till vänster (desktop) eller överst (mobil)
  via en delad layoutId, och panelen med storlek och köpknapp glider in
  bredvid. Pilarna vid plagget bläddrar mellan produktens bilder.

  Escape eller krysset stänger och lämnar tillbaka fokus till plagget på
  stången. Storleken måste väljas aktivt, precis som på produktsidan.
*/

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { forwardRef, useEffect, useRef, useState } from "react";
import { ArrowRight, CaretLeft, CaretRight, Plus, X } from "@phosphor-icons/react";
import type { Product } from "@/config";
import { useCart } from "@/components/cart-context";
import { formatPrice } from "@/lib/format";

type Props = {
  product: Product;
  layoutId: string;
  index: number;
  count: number;
  onClose: () => void;
};

export const RailDetail = forwardRef<HTMLDivElement, Props>(function RailDetail(
  { product, layoutId, index, count, onClose },
  ref,
) {
  const reduceMotion = useReducedMotion();
  const { addItem } = useCart();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Friställda bilder (rygg, framsida) om de finns, annars produktfotona.
  const isCutout = Boolean(product.railImages?.length);
  const gallery = isCutout ? (product.railImages as string[]) : product.images;
  const [image, setImage] = useState(0);
  const [size, setSize] = useState<string | null>(product.sizes.length === 1 ? product.sizes[0] : null);
  const [color, setColor] = useState(product.colors[0]);
  const [sizeError, setSizeError] = useState(false);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function add() {
    if (!size) {
      setSizeError(true);
      return;
    }
    addItem({ productId: product.id, size, color }, 1);
  }

  const slide = (from: number) =>
    reduceMotion
      ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, x: from },
          animate: { opacity: 1, x: 0 },
          transition: { type: "spring" as const, stiffness: 140, damping: 22, delay: 0.12 },
        };


  return (
    <motion.div
      ref={ref}
      role="region"
      aria-labelledby="stangen-detalj"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      className="grid gap-6 px-4 pb-14 pt-8 sm:px-8 md:min-h-[600px] md:grid-cols-12 md:items-center md:gap-10 md:pb-20"
    >
      {/* ── Plagget ── */}
      <div className="relative md:col-span-7">
        <div className="relative flex h-[300px] items-center justify-center sm:h-[380px] md:h-[520px]">
          <AnimatePresence mode="popLayout" initial={false}>
            {isCutout ? (
              <motion.div
                key={gallery[image]}
                // Första bilden delar layoutId med plagget på stången, så
                // den glider dit. Övriga bilder tonar in på plats.
                layoutId={image === 0 ? layoutId : undefined}
                initial={image === 0 ? undefined : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
                className="relative h-full"
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              >
                <Image
                  src={gallery[image]}
                  alt={`${product.name}, bild ${image + 1} av ${gallery.length}`}
                  width={800}
                  height={800}
                  priority={image === 0}
                  sizes="(max-width: 768px) 95vw, 560px"
                  className="h-full w-auto max-w-full object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.2)]"
                />
              </motion.div>
            ) : (
              <motion.div
                key={gallery[image]}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="relative aspect-[3/4] h-full overflow-hidden"
              >
                <Image
                  src={gallery[image]}
                  alt={`${product.name}, bild ${image + 1} av ${gallery.length}`}
                  fill
                  sizes="(max-width: 768px) 80vw, 420px"
                  className="object-cover"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setImage((i) => (i - 1 + gallery.length) % gallery.length)}
                aria-label="Föregående bild"
                className="absolute left-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-primary/15 bg-surface/80 backdrop-blur transition-colors hover:bg-surface"
              >
                <CaretLeft size={16} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setImage((i) => (i + 1) % gallery.length)}
                aria-label="Nästa bild"
                className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-primary/15 bg-surface/80 backdrop-blur transition-colors hover:bg-surface"
              >
                <CaretRight size={16} aria-hidden />
              </button>
            </>
          )}
        </div>

        {gallery.length > 1 && (
          <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
            {gallery.map((g, i) => (
              <span
                key={g}
                className={`h-1 rounded-full bg-primary transition-all duration-300 ${
                  i === image ? "w-6 opacity-90" : "w-1.5 opacity-25"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Panelen ── */}
      <motion.div {...slide(40)} className="md:col-span-5">
        <div className="relative rounded-card border border-primary/10 bg-surface p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.25)] sm:p-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng och gå tillbaka till stången"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-accent"
          >
            <X size={18} aria-hidden />
          </button>

          <p className="label-wide opacity-70">
            {product.category} · {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </p>
          <h3
            id="stangen-detalj"
            ref={headingRef}
            tabIndex={-1}
            className="display mt-3 pr-10 text-[clamp(1.6rem,5vw,2.2rem)] outline-none"
          >
            {product.name}
          </h3>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="text-lg font-bold tabular-nums">{formatPrice(product.price)}</span>
            <span className="text-xs opacity-70">inkl. moms</span>
          </p>

          {product.colors.length > 1 ? (
            <div className="mt-6">
              <p className="label-wide mb-2.5">
                Färg <span className="opacity-70">{color}</span>
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Välj färg">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-pressed={color === c}
                    className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                      color === c ? "border-primary bg-primary text-surface" : "border-primary/15 hover:bg-accent"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="label-wide mt-6">
              Färg <span className="opacity-70">{color}</span>
            </p>
          )}

          {/* Storlek: segmentkontroll där markeringen glider mellan valen. */}
          <div className="mt-6">
            <div className="mb-2.5 flex items-baseline justify-between">
              <p className="label-wide">
                Storlek {size && <span className="opacity-70">{size}</span>}
              </p>
              <Link
                href={`/product/${product.id}#storleksguide`}
                className="text-xs underline underline-offset-4 opacity-70 hover:opacity-100"
              >
                Storleksguide
              </Link>
            </div>
            <div
              role="radiogroup"
              aria-label="Välj storlek"
              className="relative flex rounded-full bg-accent p-1"
            >
              {product.sizes.map((s) => {
                const selected = size === s;
                return (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setSize(s);
                      setSizeError(false);
                    }}
                    className="relative z-10 flex-1 rounded-full py-2.5 text-sm transition-colors"
                  >
                    {selected && (
                      <motion.span
                        layoutId="rail-size-pill"
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-full bg-surface shadow-[0_2px_10px_rgba(0,0,0,0.12)]"
                      />
                    )}
                    <span className={selected ? "font-semibold" : "opacity-70"}>{s}</span>
                  </button>
                );
              })}
            </div>
            {sizeError && (
              <p role="alert" className="mt-2.5 text-sm text-red-700">
                Välj en storlek först.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={add}
            className="label-wide group mt-6 flex w-full items-center justify-between rounded-full bg-primary px-6 py-4 text-surface transition-opacity hover:opacity-90"
          >
            <span>Lägg i varukorg{size ? ` · ${size}` : ""}</span>
            <span className="tabular-nums">{formatPrice(product.price)}</span>
          </button>

          <div className="mt-6 border-t border-primary/10">
            <Row title="Detaljer" defaultOpen>
              <p>{product.description}</p>
            </Row>
            <Row title="Om plagget">
              <ul className="space-y-1">
                {product.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </Row>
            <Row title="Frakt och retur">
              <p>Fri frakt över 800 kr. Betalning via Stripe.</p>
            </Row>
          </div>

          <Link
            href={`/product/${product.id}`}
            className="label-wide group mt-6 inline-flex items-center gap-2 border-b border-primary/40 pb-1 transition-colors hover:border-primary"
          >
            Hela produktsidan
            <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
});

function Row({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-primary/10">
      <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <Plus size={14} aria-hidden className="opacity-60 transition-transform group-open:rotate-45" />
      </summary>
      <div className="pb-4 text-sm leading-relaxed opacity-75">{children}</div>
    </details>
  );
}
