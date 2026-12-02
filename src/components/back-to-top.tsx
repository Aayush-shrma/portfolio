"use client";

import { useEffect, useState } from "react";

/** Round button in the corner that appears once you've scrolled a screen down. */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const update = () => setShow(window.scrollY > window.innerHeight);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <a
      href="#top"
      aria-label="Back to top"
      title="Back to top"
      tabIndex={show ? 0 : -1}
      className={`fixed right-5 bottom-5 z-40 grid size-11 place-items-center rounded-full border border-line-strong bg-surface/90 text-muted shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:text-fg ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </a>
  );
}
