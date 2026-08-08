"use client";

/*
  Scroll-reveal-wrapper: innehållet tonas in med en mjuk spring-rörelse
  när det kommer in i viewporten. Animerar endast transform/opacity
  (GPU-vänligt) och stängs av helt för användare med reducerad rörelse.
*/

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Fördröjning i sekunder — används för stagger i grids. */
  delay?: number;
  className?: string;
};

export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ type: "spring", stiffness: 90, damping: 18, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
