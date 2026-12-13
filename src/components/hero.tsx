"use client";

/*
  Hero — asymmetrisk split, medvetet inte centrerad.

  Mobil:   rubrik, text och knappar ligger överst och syns utan att scrolla.
           Bilderna tittar fram i underkant och drar ner blicken av sig själva.
  Desktop: 12-kolumnersgrid. Texten tar 5 kolumner och ligger i botten,
           bilderna 7 kolumner i två förskjutna lager som ger djup.

  Entrén är en staggrad fade-up med spring-fysik; den stängs av helt för
  den som valt mindre rörelse.

  Stjärnan: roterar långsamt, blänker till med jämna mellanrum och åker
  iväg uppåt-höger när man scrollar förbi heron. Rörelsen är kopplad till
  scroll-positionen (inte till en scroll-lyssnare) och går genom en
  fjäder, så den känns tung i starten och hinner ifatt mjukt.
*/

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "@phosphor-icons/react";
import { config } from "@/config";
import { Sparkle } from "@/components/brand/marks";

export function Hero() {
  const reduceMotion = useReducedMotion();
  const [first, second] = config.products;

  const sectionRef = useRef<HTMLElement>(null);

  // 0 när heron står still överst, 1 när den har scrollats helt ur vägen.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const flight = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.5,
  });

  // Banan gar rakt upp med en lätt drift at hoger. Uppat ar det enda hallet
  // dar stjarnan garanterat bara passerar sidbakgrunden och inte nagon av de
  // morka produktplattorna, som den skulle bli osynlig mot.
  const starX = useTransform(flight, [0, 1], [0, 120]);
  const starY = useTransform(flight, [0, 1], [0, -460]);
  const starRotate = useTransform(flight, [0, 1], [0, 190]);
  const starScale = useTransform(flight, [0, 1], [1, 0.2]);
  // Borta innan heron är det, så den inte ligger kvar i kanten.
  const starOpacity = useTransform(flight, [0, 0.7], [1, 0]);

  const fadeUp = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { type: "spring" as const, stiffness: 95, damping: 19, delay },
  });

  return (
    <section
      ref={sectionRef}
      className="mx-auto max-w-[1400px] px-4 pb-16 pt-24 sm:px-8 md:flex md:min-h-[100dvh] md:flex-col md:justify-center md:pb-20"
    >
      <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-center md:gap-10">
        {/* Textkolumn */}
        <div className="md:col-span-6">
          <motion.h1
            {...fadeUp(0.05)}
            className="display max-w-[11ch] text-[clamp(2.2rem,10.5vw,3.2rem)] md:text-[clamp(2.8rem,4.6vw,4.2rem)]"
          >
            {config.brand.tagline}
          </motion.h1>

          <motion.p {...fadeUp(0.14)} className="mt-5 max-w-[34ch] text-base leading-relaxed opacity-70">
            {config.brand.story}
          </motion.p>

          <motion.div {...fadeUp(0.22)} className="mt-8 flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/shop"
              className="label-wide group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 text-surface sm:gap-2.5 sm:px-7 sm:py-4 transition-opacity hover:opacity-90"
            >
              Till butiken
              <ArrowRight
                size={16}
                weight="bold"
                aria-hidden
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="#om"
              className="label-wide hairline inline-flex items-center rounded-full border px-5 py-3.5 transition-colors hover:bg-accent sm:px-7 sm:py-4"
            >
              Vårt hantverk
            </Link>
          </motion.div>
        </div>

        {/* Bildkolumn: två förskjutna lager plus stjärnan som roterar långsamt. */}
        <div className="relative md:col-span-6">
          <motion.div
            {...fadeUp(0.18)}
            className="relative ml-auto aspect-[3/4] w-[72%] overflow-hidden rounded-card bg-accent md:w-[74%]"
          >
            <Image
              src={first.images[0]}
              alt={first.name}
              fill
              priority
              sizes="(max-width: 768px) 76vw, 40vw"
              className="object-cover"
            />
          </motion.div>

          <motion.div
            {...fadeUp(0.3)}
            className="absolute -bottom-6 left-0 aspect-[3/4] w-[40%] overflow-hidden rounded-card bg-accent shadow-2xl md:-bottom-10 md:w-[38%]"
          >
            <Image
              src={second.images[0]}
              alt={second.name}
              fill
              sizes="(max-width: 768px) 42vw, 20vw"
              className="object-cover"
            />
          </motion.div>

          {/*
            Tre lager transform som inte krockar: ytterst scroll-flykten,
            sedan den långsamma rotationen, innerst blänket.
          */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -top-4 left-0 z-10 md:top-[4%] md:left-[2%]"
            style={
              reduceMotion
                ? undefined
                : {
                    x: starX,
                    y: starY,
                    rotate: starRotate,
                    scale: starScale,
                    opacity: starOpacity,
                  }
            }
          >
            <span className="spin-slow block">
              <Sparkle className="glint w-16 text-pop sm:w-20 md:w-24" />
            </span>
          </motion.div>

          {/* Luft under det överlappande lagret på mobil. */}
          <div className="h-8 md:h-0" aria-hidden />
        </div>
      </div>
    </section>
  );
}
