"use client";

import { motion } from "motion/react";
import { once, pop } from "./motion";

/** Pops its children up into place the first time they scroll into view. Never reverses. */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={once}
      transition={{ ...pop, delay }}
    >
      {children}
    </motion.div>
  );
}
