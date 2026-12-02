"use client";

import { motion } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

/** Horizontal bar that grows to `pct` when scrolled into view. */
export function Bar({ pct, tone, delay = 0 }: { pct: number; tone: "accent" | "muted"; delay?: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-line">
      <motion.div
        className={`h-full rounded-full ${tone === "accent" ? "bg-[var(--pc,var(--accent))]" : "bg-faint/60"}`}
        initial={{ width: 0 }}
        whileInView={{ width: `${pct}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay, ease }}
      />
    </div>
  );
}

/** Two-part split bar (e.g. escalate vs auto-handle). */
export function SplitBar({ a, b }: { a: number; b: number }) {
  const pa = (a / (a + b)) * 100;
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-line">
      <motion.div
        className="h-full bg-ember/80"
        initial={{ width: 0 }}
        whileInView={{ width: `${pa}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease }}
      />
      <motion.div
        className="h-full bg-[var(--pc,var(--accent))]"
        initial={{ width: 0 }}
        whileInView={{ width: `${100 - pa}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.15, ease }}
      />
    </div>
  );
}
