"use client";

/*
  Hero — asymmetrisk split, ej centrerad.
  Mobil: rubrik + CTA överst (synliga utan scroll), bild under.
  Desktop: 12-kolumners grid där texten tar 5 kolumner (vänster, i botten)
  och bilderna 7 kolumner med två överlappande, förskjutna bilder.
  Entré-animation: staggerad fade-up med spring-fysik.
*/

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "@phosphor-icons/react";
import { config } from "@/config";

export function Hero() {
  const reduceMotion = useReducedMotion();

  // Gemensam variant för staggerade entré-element.
  const fadeUp = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { type: "spring" as const, stiffness: 90, damping: 18, delay },
  });

  return (
    <section className="mx-auto min-h-[100dvh] max-w-[1400px] px-4 pt-24 sm:px-8 md:flex md:flex-col md:justify-center md:pb-10">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
        {/* Textkolumn — vänsterställd, ligger i grid-botten för asymmetri. */}
        <div className="md:col-span-5 md:pb-12">
          <motion.h1
            {...fadeUp(0.05)}
            className="display text-[clamp(2.6rem,9vw,5rem)] md:text-[clamp(3rem,4.5vw,4.5rem)]"
          >
            {config.brand.tagline}
          </motion.h1>

          <motion.p {...fadeUp(0.15)} className="mt-5 max-w-[36ch] text-base leading-relaxed opacity-70">
            Plagg gjorda för att användas. Utforska säsongens kollektion.
          </motion.p>

          <motion.div {...fadeUp(0.25)} className="mt-8">
            <Link
              href="/shop"
              className="label-wide inline-flex items-center gap-2.5 rounded-full bg-primary px-7 py-4 text-surface transition-all hover:gap-4 hover:opacity-90"
            >
              Till butiken
              <ArrowRight size={16} weight="bold" aria-hidden />
            </Link>
          </motion.div>
        </div>

        {/* Bildkolumn — två förskjutna bilder skapar djup och asymmetri. */}
        <div className="relative md:col-span-7">
          <motion.div
            {...fadeUp(0.2)}
            className="relative ml-auto aspect-[3/4] w-[78%] overflow-hidden rounded-xl bg-accent md:w-[70%]"
          >
            <Image
              src={config.products[0].images[0]}
              alt={config.products[0].name}
              fill
              priority
              sizes="(max-width: 768px) 78vw, 40vw"
              className="object-cover"
            />
          </motion.div>

          <motion.div
            {...fadeUp(0.35)}
            className="absolute -bottom-8 left-0 aspect-[3/4] w-[42%] overflow-hidden rounded-xl bg-accent shadow-xl md:-bottom-12 md:w-[36%]"
          >
            <Image
              src={config.products[1].images[0]}
              alt={config.products[1].name}
              fill
              sizes="(max-width: 768px) 42vw, 20vw"
              className="object-cover"
            />
          </motion.div>

          {/* Luft under den överlappande bilden på mobil. */}
          <div className="h-10 md:h-0" aria-hidden />
        </div>
      </div>
    </section>
  );
}
