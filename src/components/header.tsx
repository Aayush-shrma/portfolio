"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { CommandPalette } from "./command-palette";
import { MoonIcon, SearchIcon, SunIcon } from "./icons";
import { ScrollProgress } from "./motion";

const NAV = [
  { href: "#work", label: "work" },
  { href: "#oss", label: "oss" },
  { href: "#activity", label: "activity" },
  { href: "#receipts", label: "receipts" },
];

export function Header() {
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
      <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <div className="flex h-12 items-center gap-4 px-4 sm:px-6">
          <a href="#top" className="font-mono text-sm font-medium tracking-tight">
            aayush<span className="text-accent">.</span>
          </a>
          <nav className="hidden items-center gap-4 font-mono text-xs text-muted sm:flex" aria-label="Sections">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="transition-colors hover:text-fg">
                {n.label}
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
