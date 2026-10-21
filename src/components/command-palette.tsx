"use client";

import { useLenis } from "lenis/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SearchIcon } from "./icons";
import { search } from "./search-index";

const SUGGESTIONS = ["used postgres?", "async", "how do you evaluate llms", "deployed projects"];

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => search(query), [query]);
  const lenis = useLenis();

  // freeze page scroll while the palette is open
  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open, lenis]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "/" && !open && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  const go = useCallback(
    (href: string) => {
      onOpenChange(false);
      if (href.startsWith("#")) {
        const el = document.querySelector<HTMLElement>(href);
        if (lenis && el) lenis.scrollTo(el, { offset: -64 });
        else el?.scrollIntoView({ behavior: "smooth" });
        history.replaceState(null, "", href);
      } else {
        window.open(href, "_blank", "noreferrer");
      }
    },
    [onOpenChange, lenis],
  );

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      go(results[active].doc.href);
    } else if (e.key === "Escape") {
      onOpenChange(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={(e) => e.target === e.currentTarget && onOpenChange(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search this site"
            className="w-full max-w-lg overflow-hidden rounded-xl border border-line-strong bg-surface shadow-2xl"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <SearchIcon className="shrink-0 text-faint" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onInputKey}
                placeholder="Ask anything: “used postgres?”"
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-faint focus-visible:outline-none"
                aria-controls="palette-results"
                aria-activedescendant={results[active] ? `palette-${active}` : undefined}
              />
              <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-faint">esc</kbd>
            </div>

            <ul id="palette-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-1.5">
              {results.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-faint">
                  No match. Try <span className="text-muted">“fastapi”</span> or <span className="text-muted">“eval”</span>.
                </li>
              )}
              {results.map(({ doc, score }, i) => (
                <li
                  key={doc.title + doc.kind}
                  id={`palette-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(doc.href)}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 ${i === active ? "bg-surface-2" : ""}`}
                >
                  <span className="w-14 shrink-0 font-mono text-[10px] uppercase tracking-wider text-faint">{doc.kind}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-fg">{doc.title}</span>
                    <span className="block truncate text-xs text-muted">{doc.hint}</span>
                  </span>
                  {score !== null && (
                    <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] text-faint tabular-nums" title="Relevance score">
                      <span className="h-1 w-10 overflow-hidden rounded-full bg-line">
                        <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.min(score, 1) * 100}%` }} />
                      </span>
                      {score.toFixed(2)}
                    </span>
                  )}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line px-4 py-2 font-mono text-[10px] text-faint">
              {query ? (
                <span>lexical ranking · prefix + fuzzy match · {results.length} hits</span>
              ) : (
                <>
                  <span>try:</span>
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => setQuery(s)} className="hover:text-accent">
                      {s}
                    </button>
                  ))}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
