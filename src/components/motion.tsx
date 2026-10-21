"use client";

import { animate, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Springy "pop" used by every reveal on the page. */
export const pop = { type: "spring", stiffness: 260, damping: 26, mass: 0.9 } as const;

/** Thin accent bar under the header that tracks page scroll. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  return <motion.div aria-hidden className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-accent" style={{ scaleX }} />;
}

/** Splits a heading into words that rise and unblur one after another. */
export function WordReveal({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
      transition={{ staggerChildren: 0.045 }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: "110%", opacity: 0, filter: "blur(6px)" },
              show: { y: "0%", opacity: 1, filter: "blur(0px)", transition: pop },
            }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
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
      transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
    />
  );
}

/**
 * Animates the first number in `text` from 0 when scrolled into view,
 * keeping its prefix, suffix, decimals and thousands separators.
 */
export function CountUp({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    const match = text.match(/^(.*?)(\d[\d,]*\.?\d*)(.*)$/);
    if (!match || !inView || reduce) return;
    const [, pre, num, post] = match;
    const target = Number(num.replace(/,/g, ""));
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    const commas = num.includes(",");
    const fmt = (v: number) =>
      pre +
      (commas ? v.toLocaleString("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: decimals }) : v.toFixed(decimals)) +
      post;
    const controls = animate(0, target, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(fmt(v)),
      onComplete: () => setShown(null),
    });
    return () => controls.stop();
  }, [inView, reduce, text]);

  // invisible full text reserves the width so nothing jiggles while counting
  return (
    <span ref={ref} className="relative inline-block">
      <span className={shown === null ? "" : "invisible"}>{text}</span>
      {shown !== null && <span className="absolute inset-0 whitespace-nowrap">{shown}</span>}
    </span>
  );
}

/** Screenshot that tilts back and scales up into place as it scrolls into view. */
export function ScrollTilt({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const rotateX = useTransform(p, [0, 1], [18, 0]);
  const scale = useTransform(p, [0, 1], [0.9, 1]);
  const opacity = useTransform(p, [0, 0.5], [0.3, 1]);
  return (
    <div ref={ref} style={{ perspective: 1200 }}>
      <motion.div style={reduce ? undefined : { rotateX, scale, opacity, transformOrigin: "50% 100%" }}>{children}</motion.div>
    </div>
  );
}

/** Hero content drifts up and fades slightly as you scroll away from it. */
export function HeroParallax({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.25]);
  return (
    <motion.div ref={ref} style={reduce ? undefined : { y, opacity }}>
      {children}
    </motion.div>
  );
}

/** Staggered entrance for a group; children should be <PopItem>. */
export function PopGroup({ children, className, stagger = 0.07 }: { children: React.ReactNode; className?: string; stagger?: number }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ staggerChildren: stagger }}
    >
      {children}
    </motion.div>
  );
}

export const popVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.97, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: pop },
};

export function PopItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={popVariants}>
      {children}
    </motion.div>
  );
}
