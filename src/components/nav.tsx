"use client";

/*
  Navigation. Fast i toppen, en rad, 64px hög.
  Bakgrunden går från transparent till blurrad yta när sidan scrollas —
  drivs av framer-motions useScroll, aldrig window.addEventListener("scroll").

  Mobil: en hamburgare öppnar en helskärmsmeny. Desktop: länkarna syns direkt.
*/

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { Bag, List, X } from "@phosphor-icons/react";
import { config, categories } from "@/config";
import { useCart } from "@/components/cart-context";
import { Wordmark } from "@/components/brand/marks";

const links = [
  { href: "/shop", label: "Butik" },
  { href: "/shop#om", label: "Om oss" },
];

export function Nav() {
  const { count, openCart } = useCart();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  // Stäng menyn vid sidbyte, och lås sidans scroll medan den är öppen.
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
          scrolled || menuOpen
            ? "bg-surface/85 shadow-[0_1px_0_0_color-mix(in_srgb,var(--primary)_12%,transparent)] backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/" aria-label={`${config.brand.name}, till startsidan`} className="shrink-0">
            <Wordmark className="h-[18px] w-auto transition-opacity hover:opacity-65" />
          </Link>

          {/* Desktoplänkar */}
          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="label-wide rounded-full px-4 py-2.5 transition-colors hover:bg-accent"
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Öppna varukorgen, ${count} ${count === 1 ? "vara" : "varor"}`}
              className="relative rounded-full p-2.5 transition-colors hover:bg-accent"
            >
              <Bag size={22} aria-hidden />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-pop px-1 text-[11px] font-bold tabular-nums text-[#0E0E0E]">
                  {count}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Stäng menyn" : "Öppna menyn"}
              aria-expanded={menuOpen}
              className="rounded-full p-2.5 transition-colors hover:bg-accent md:hidden"
            >
              {menuOpen ? <X size={22} aria-hidden /> : <List size={22} aria-hidden />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobilmeny */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            aria-label="Mobilmeny"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-x-0 top-16 z-30 border-t bg-surface px-4 pb-8 pt-4 hairline md:hidden"
          >
            <ul className="flex flex-col">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="display block py-3 text-3xl transition-opacity hover:opacity-60"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Kategorigenvägar — tar användaren rakt in i rätt del av sortimentet. */}
            <ul className="mt-5 flex flex-wrap gap-2">
              {categories.map((c) => (
                <li key={c}>
                  <Link
                    href={`/shop?kategori=${encodeURIComponent(c)}`}
                    className="label-wide hairline block rounded-full border px-4 py-2.5 transition-colors hover:bg-accent"
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
