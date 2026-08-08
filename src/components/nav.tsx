"use client";

/*
  Navigation. Fast i toppen, en rad, låg höjd (64px).
  Bakgrunden går från transparent till blurrad yta när sidan scrollas —
  drivs av framer-motions useScroll (aldrig window.addEventListener("scroll")).
*/

import Link from "next/link";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { Bag } from "@phosphor-icons/react";
import { config } from "@/config";
import { useCart } from "@/components/cart-context";

export function Nav() {
  const { count, openCart } = useCart();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 24);
  });

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        scrolled
          ? "bg-surface/90 shadow-[0_1px_0_0_color-mix(in_srgb,var(--primary)_12%,transparent)] backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-8">
        {/* Varumärkesnamnet fungerar som logotyp tills en riktig logga finns i config. */}
        <Link href="/" className="display text-lg tracking-tight transition-opacity hover:opacity-70">
          {config.brand.name}
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/shop"
            className="label-wide rounded-full px-4 py-2.5 transition-colors hover:bg-accent"
          >
            Butik
          </Link>

          {/* Varukorgsknapp med antal-badge. Öppnar slide-over-drawern. */}
          <button
            type="button"
            onClick={openCart}
            aria-label={`Öppna varukorgen, ${count} ${count === 1 ? "vara" : "varor"}`}
            className="relative rounded-full p-2.5 transition-colors hover:bg-accent"
          >
            <Bag size={22} weight="regular" aria-hidden />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-surface">
                {count}
              </span>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}
