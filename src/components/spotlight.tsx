"use client";

import { useEffect, useRef } from "react";

/** Each agent trails the pointer at its own speed and circles it at its own distance. */
const AGENTS = [
  { speed: 0.2, radius: 20, spin: 0.9, size: 17, label: "agent" },
  { speed: 0.14, radius: 26, spin: 1.6, size: 14 },
  { speed: 0.1, radius: 38, spin: -1.2, size: 13 },
  { speed: 0.075, radius: 30, spin: 2.1, size: 12 },
  { speed: 0.055, radius: 46, spin: -0.8, size: 11 },
];

function Cursor({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
      <path d="M4 2.5 20 11l-7.2 1.9L9.5 20z" fill="var(--pc, var(--accent))" stroke="var(--bg)" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Wraps a card. While a mouse hovers it, a small swarm of cursors in the project's colour (--pc)
 * chases the pointer. Purely decorative: off on touch screens and for reduced motion.
 */
export function Spotlight({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const state = useRef({ tx: 0, ty: 0, on: false, raf: 0, pos: AGENTS.map(() => ({ x: 0, y: 0 })) });

  useEffect(() => {
    const s = state.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);

  const tick = (t: number) => {
    const s = state.current;
    AGENTS.forEach((a, i) => {
      const angle = (t / 1000) * a.spin + i * 1.7;
      const gx = s.tx + Math.cos(angle) * a.radius;
      const gy = s.ty + Math.sin(angle) * a.radius;
      const p = s.pos[i];
      p.x += (gx - p.x) * a.speed;
      p.y += (gy - p.y) * a.speed;
      const el = els.current[i];
      if (el) el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    });
    if (s.on) s.raf = requestAnimationFrame(tick);
  };

  const local = (e: React.PointerEvent) => {
    const r = wrap.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div
      ref={wrap}
      className={`group/swarm relative overflow-hidden ${className}`}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const s = state.current;
        const { x, y } = local(e);
        s.tx = x;
        s.ty = y;
        // agents fly in from the corner nearest to where you entered
        s.pos.forEach((p) => {
          p.x = x < wrap.current!.clientWidth / 2 ? -20 : wrap.current!.clientWidth + 20;
          p.y = y;
        });
        s.on = true;
        cancelAnimationFrame(s.raf);
        s.raf = requestAnimationFrame(tick);
        wrap.current!.dataset.swarm = "on";
      }}
      onPointerMove={(e) => {
        if (!state.current.on) return;
        const { x, y } = local(e);
        state.current.tx = x;
        state.current.ty = y;
      }}
      onPointerLeave={() => {
        const s = state.current;
        if (!s.on) return;
        s.on = false;
        delete wrap.current!.dataset.swarm;
      }}
    >
      {children}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
        {AGENTS.map((a, i) => (
          <div
            key={i}
            ref={(el) => {
              els.current[i] = el;
            }}
            className="absolute top-0 left-0 opacity-0 transition-opacity duration-300 [[data-swarm=on]_&]:opacity-100"
            style={{ transitionDelay: `${i * 40}ms` }}
          >
            <div style={{ opacity: 1 - i * 0.13 }}>
              <Cursor size={a.size} />
              {a.label && (
                <span className="pc-soft pc-border pc-text ml-3 -mt-1 inline-block rounded border px-1 font-mono text-[9px] leading-tight backdrop-blur">
                  {a.label}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
