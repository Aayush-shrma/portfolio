"use client";

import { animate, motion, useInView, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef } from "react";

/** Springy "pop" used by every reveal on the page: quick, with a little overshoot. */
export const pop = { type: "spring", stiffness: 320, damping: 22, mass: 0.8 } as const;

/** Every reveal plays once, a little before the element reaches the screen, and never reverses. */
export const once = { once: true, margin: "0px 0px -60px 0px" } as const;

/** Thin gradient bar under the header that tracks page scroll. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      className="absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-gradient-to-r from-[#8ab4f8] via-[#c084fc] to-[#4ade80]"
      style={{ scaleX }}
    />
  );
}

/** Splits a heading into words that spring up out of a mask one after another. */
export function WordReveal({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={once}
      transition={{ staggerChildren: 0.06 }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span key={i} aria-hidden>
          <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: "115%", rotate: 6 },
                show: { y: "0%", rotate: 0, transition: pop },
              }}
            >
              {w}
            </motion.span>
          </span>
          {/* the space lives outside the inline-block, where it can't be collapsed */}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </motion.span>
  );
}

/** Rule that draws itself left-to-right when it scrolls into view. */
export function DrawLine({ className = "" }: { className?: string }) {
  return (
    <motion.div
      aria-hidden
      className={`h-px origin-left bg-line ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
    />
  );
}

/**
 * Animates the first number in `text` from 0 when scrolled into view,
 * keeping its prefix, suffix, decimals and thousands separators.
 * Writes straight to the DOM each frame instead of re-rendering React.
 */
export function CountUp({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const real = useRef<HTMLSpanElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    const match = text.match(/^(.*?)(\d[\d,]*\.?\d*)(.*)$/);
    const el = out.current;
    const shown = real.current;
    if (!match || !inView || reduce || !el || !shown) return;
    const [, pre, num, post] = match;
    const target = Number(num.replace(/,/g, ""));
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    const commas = num.includes(",");
    const fmt = (v: number) =>
      pre +
      (commas ? v.toLocaleString("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: decimals }) : v.toFixed(decimals)) +
      post;
    shown.style.visibility = "hidden";
    el.hidden = false;
    const done = () => {
      el.hidden = true;
      shown.style.visibility = "";
    };
    const controls = animate(0, target, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = fmt(v);
      },
      onComplete: done,
    });
    return () => {
      controls.stop();
      done();
    };
  }, [inView, reduce, text]);

  // the real text keeps its width reserved so nothing jiggles while counting
  return (
    <span ref={ref} className="relative inline-block">
      <span ref={real}>{text}</span>
      <span ref={out} hidden className="absolute inset-0 whitespace-nowrap" />
    </span>
  );
}

/** Screenshot that unveils from the bottom and settles into place the first time it scrolls in. */
export function ScrollTilt({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.94, clipPath: "inset(18% 0% 0% 0% round 10px)" }}
      whileInView={{ opacity: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0% round 10px)" }}
      viewport={once}
      transition={{ ...pop, stiffness: 200, damping: 24, clipPath: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
    >
      {children}
    </motion.div>
  );
}

/** Staggered entrance for a group; children should be <PopItem>. */
export function PopGroup({ children, className, stagger = 0.07 }: { children: React.ReactNode; className?: string; stagger?: number }) {
  return (
    <motion.div className={className} initial="hidden" whileInView="show" viewport={once} transition={{ staggerChildren: stagger }}>
      {children}
    </motion.div>
  );
}

export const popVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.9 },
  show: { opacity: 1, y: 0, scale: 1, transition: pop },
};

export function PopItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={popVariants}>
      {children}
    </motion.div>
  );
}

/** Same pop as PopItem, but renders as an inline element (for tags inside a wrapping row). */
export function PopSpan({ children }: { children: React.ReactNode }) {
  return (
    <motion.span className="inline-flex" variants={popVariants}>
      {children}
    </motion.span>
  );
}
