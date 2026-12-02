"use client";

import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// the search palette (and its search index) loads in its own chunk after the page is up
const CommandPalette = dynamic(() => import("./command-palette").then((m) => m.CommandPalette), { ssr: false });
import { MoonIcon, SearchIcon, SunIcon } from "./icons";
import { ScrollProgress } from "./motion";

const NAV = [
  { href: "#work", label: "work" },
  { href: "#oss", label: "oss" },
  { href: "#activity", label: "activity" },
  { href: "#receipts", label: "receipts" },
];

/** The nav section whose top has passed the upper third of the screen. */
function useActiveSection() {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const update = () => {
      let current: string | null = null;
      for (const n of NAV) {
        const el = document.getElementById(n.href.slice(1));
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = n.href;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return active;
}

export function Header() {
  const active = useActiveSection();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mac, setMac] = useState<boolean | null>(null);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
    setMac(/Mac|iPhone|iPad/.test(navigator.platform));
  }, []);

  const dark = !mounted || resolvedTheme === "dark";

  return (
    <>
      <header className={`sticky top-0 z-40 border-b border-line backdrop-blur-md transition-[background-color,box-shadow] duration-300 ${scrolled ? "bg-bg/90 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.5)]" : "bg-bg/70"}`}>
        <div className="flex h-12 items-center gap-4 px-4 sm:px-6 lg:px-10">
          <a href="#top" className="font-mono text-sm font-medium tracking-tight">
            aayush<span className="text-accent">.</span>
          </a>
          <nav className="hidden items-center gap-4 font-mono text-xs text-muted sm:flex" aria-label="Sections">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className={`relative py-1 transition-colors hover:text-fg ${active === n.href ? "text-fg" : ""}`}
                aria-current={active === n.href ? "true" : undefined}
              >
                {n.label}
                {active === n.href && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-0 -bottom-[14px] h-[2px] rounded-full bg-accent"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              onClick={() => setOpen(true)}
              className="flex h-8 items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-xs text-faint transition-colors hover:border-line-strong hover:text-muted"
              aria-label="Search this site"
            >
              <SearchIcon width={13} height={13} />
              <span className="hidden sm:inline">Search</span>
              {mac !== null && (
                <kbd className="hidden rounded border border-line px-1 font-mono text-[10px] sm:inline">{mac ? "⌘K" : "Ctrl K"}</kbd>
              )}
            </button>
            <button
              onClick={() => setTheme(dark ? "light" : "dark")}
              className="grid size-8 place-items-center rounded-md border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-fg"
              aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
            >
              {dark ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </div>
        <ScrollProgress />
      </header>
      <CommandPalette open={open} onOpenChange={setOpen} />
    </>
  );
}
