"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export type Stage = { name: string; tech: string; detail: React.ReactNode };

/** A clickable left-to-right pipeline; the selected stage explains itself below. */
export function Pipeline({ stages, label }: { stages: Stage[]; label: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="rounded-lg border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-faint">
        <span>{label}</span>
        <span>click a stage</span>
      </div>
      <div className="grid grid-cols-3 gap-px bg-line sm:grid-cols-6" role="tablist" aria-label={label}>
        {stages.map((s, i) => (
          <button
            key={s.name}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`relative bg-surface px-2.5 py-3 text-left transition-colors ${i === active ? "bg-surface-2" : "hover:bg-surface-2/60"}`}
          >
            <span className="block font-mono text-[10px] text-faint">0{i + 1}</span>
            <span className={`block text-[13px] font-medium ${i === active ? "text-accent" : "text-fg"}`}>{s.name}</span>
            <span className="block truncate font-mono text-[10px] text-muted">{s.tech}</span>
            {i === active && <motion.span layoutId={`${label}-underline`} className="absolute inset-x-0 bottom-0 h-px bg-accent" />}
          </button>
        ))}
      </div>
      <div className="min-h-[88px] border-t border-line px-3 py-3 text-sm leading-relaxed text-muted" role="tabpanel">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
          >
            {stages[active].detail}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
