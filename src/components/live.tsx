"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export function LocalTime({ timeZone }: { timeZone: string }) {
  const now = useNow(1000 * 15);
  if (!now) return <span className="tabular-nums">--:--</span>;
  const time = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
  return <span className="tabular-nums">{time} IST</span>;
}

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 font-mono text-xs text-muted transition-colors hover:border-line-strong hover:text-fg"
      aria-label={`Copy email address ${email}`}
    >
      {copied ? <CheckIcon width={13} height={13} className="text-good" /> : <CopyIcon width={13} height={13} />}
      {copied ? "copied" : email}
    </button>
  );
}

/**
 * Footer "request trace": real navigation timings for this page load,
 * printed like an access log line.
 */
export function RequestTrace({ builtAt }: { builtAt: string }) {
  const [t, setT] = useState<{ ttfb: number; dom: number; size: number | null; proto: string; status: number } | null>(null);
  const now = useNow(1000 * 30);

  useEffect(() => {
    const read = () => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (!nav) return;
      setT({
        ttfb: Math.round(nav.responseStart - nav.requestStart),
        dom: Math.round(nav.domContentLoadedEventEnd - nav.startTime),
        size: nav.transferSize || null,
        proto: nav.nextHopProtocol || "http",
        status: (nav as PerformanceNavigationTiming & { responseStatus?: number }).responseStatus || 200,
      });
    };
    if (document.readyState === "complete") read();
    else window.addEventListener("load", read, { once: true });
  }, []);

  const clock = now
    ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now)
    : "--:--:--";

  return (
    <code className="block overflow-x-auto font-mono text-[11px] leading-relaxed whitespace-nowrap text-faint">
      <span className="text-good">GET</span> / <span className="text-muted">{t?.proto ?? "…"}</span> →{" "}
      <span className="text-good">{t?.status ?? 200}</span> · ttfb <span className="text-muted tabular-nums">{t ? `${t.ttfb}ms` : "…"}</span> · dom{" "}
      <span className="text-muted tabular-nums">{t ? `${t.dom}ms` : "…"}</span>
      {t?.size ? (
        <>
          {" "}· <span className="text-muted tabular-nums">{(t.size / 1024).toFixed(1)}kB</span>
        </>
      ) : null}{" "}
      · {clock} IST · built {builtAt}
    </code>
  );
}
