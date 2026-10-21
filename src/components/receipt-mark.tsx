"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const WIDTH = 256;

/**
 * The [n] superscript. Its tooltip is portalled to <body> with fixed positioning,
 * so cards with overflow-hidden (or transformed parents) can't clip it.
 */
export function ReceiptMark({ n, label, self }: { n: number; label: string; self: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number; above: boolean } | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const show = () => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const x = Math.min(Math.max(8, r.left - 12), window.innerWidth - WIDTH - 8);
    const above = r.top > 96;
    setPos({ x, y: above ? r.top - 6 : r.bottom + 6, above });
  };
  const hide = () => setPos(null);

  useEffect(() => {
    if (!pos) return;
    window.addEventListener("scroll", hide, { passive: true, once: true });
    return () => window.removeEventListener("scroll", hide);
  }, [pos]);

  return (
    <>
      <a
        ref={ref}
        href={`#receipt-${n}`}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className={`ml-0.5 align-super font-mono text-[10px] no-underline ${self ? "text-faint" : "text-accent"} hover:underline`}
        aria-label={`Receipt ${n}: ${label}${self ? " (self-reported)" : ""}`}
      >
        [{n}
        {self ? "*" : ""}]
      </a>
      {mounted &&
        createPortal(
          <AnimatePresence>
            {pos && (
              <motion.span
                role="tooltip"
                className="pointer-events-none fixed z-[60] rounded-md border border-line-strong bg-surface px-3 py-2 font-mono text-[11px] leading-snug text-muted shadow-xl"
                style={{ left: pos.x, top: pos.y, width: WIDTH, translateY: pos.above ? "-100%" : "0%" }}
                initial={{ opacity: 0, scale: 0.95, y: pos.above ? 4 : -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ type: "spring", stiffness: 500, damping: 32 }}
              >
                <span className={self ? "text-ember" : "text-accent"}>{self ? "self-reported" : "receipt"}</span> · {label}
              </motion.span>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
