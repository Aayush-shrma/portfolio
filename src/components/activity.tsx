"use client";

import { useInView } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import activity from "@/data/activity.json";

type Source = "all" | "leetcode" | "github";
const DAY = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const iso = (d: Date) => d.toISOString().slice(0, 10);
const level = (n: number) => (n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4);

/** 53 weeks ending at the snapshot date, Sunday-first columns like GitHub. */
function buildWeeks(source: Source) {
  const lc = activity.leetcode.days as Record<string, number>;
  const gh = activity.github.days as Record<string, number>;
  const end = new Date(activity.fetchedAt.slice(0, 10) + "T00:00:00Z");
  const start = new Date(end.getTime() - (52 * 7 + end.getUTCDay()) * DAY);
  const weeks: { date: string; lc: number; gh: number; n: number }[][] = [];
  for (let t = start.getTime(); t <= end.getTime(); t += DAY) {
    const d = new Date(t);
    const key = iso(d);
    const l = lc[key] ?? 0;
    const g = gh[key] ?? 0;
    const n = source === "leetcode" ? l : source === "github" ? g : l + g;
    if (d.getUTCDay() === 0) weeks.push([]);
    weeks[weeks.length - 1].push({ date: key, lc: l, gh: g, n });
  }
  return weeks;
}

export function Activity() {
  const [source, setSource] = useState<Source>("all");
  const [hover, setHover] = useState<{ date: string; lc: number; gh: number } | null>(null);
  const weeks = useMemo(() => buildWeeks(source), [source]);
  const activeDays = weeks.flat().filter((d) => d.n > 0).length;
  const scroller = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, margin: "0px 0px -60px 0px" });

  // built once per source, so hovering a day doesn't re-render all 371 squares
  const grid = useMemo(
    () =>
      weeks.map((w, i) => (
        <div
          key={i}
          className={`flex flex-col gap-[3px] ${inView ? "heat-in" : "opacity-0"}`}
          style={{ animationDelay: `${i * 12}ms` }}
        >
          {w.map((d) => (
            <span
              key={d.date}
              onMouseEnter={() => setHover(d)}
              className="size-[10px] rounded-[2px] transition-colors duration-300"
              style={{ background: `var(--heat-${level(d.n)})` }}
              title={`${d.date}: ${d.lc} LeetCode, ${d.gh} GitHub`}
            />
          ))}
        </div>
      )),
    [weeks, inView],
  );

  // on narrow screens, start scrolled to the most recent weeks
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, []);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-md border border-line bg-surface p-0.5 font-mono text-[11px]" role="radiogroup" aria-label="Activity source">
          {(["all", "leetcode", "github"] as const).map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={source === s}
              onClick={() => setSource(s)}
              className={`rounded px-2.5 py-1 transition-colors ${source === s ? "bg-surface-2 text-fg" : "text-faint hover:text-muted"}`}
            >
              {s}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-faint tabular-nums" aria-live="polite">
          {hover ? (
            <>
              {new Date(hover.date + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })} ·{" "}
              <span className="text-muted">{hover.lc} LeetCode</span> · <span className="text-muted">{hover.gh} GitHub</span>
            </>
          ) : (
            <>{activeDays} active days in the last year</>
          )}
        </span>
      </div>

      <div ref={scroller} className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full flex-col gap-1">
          <div className="flex gap-[3px] pl-0 font-mono text-[9px] text-faint">
            {weeks.map((w, i) => {
              const first = new Date(w[0].date + "T00:00:00Z");
              const show = first.getUTCDate() <= 7 && i < weeks.length - 1;
              return (
                <span key={i} className="w-[10px] shrink-0 overflow-visible whitespace-nowrap">
                  {show ? MONTHS[first.getUTCMonth()] : ""}
                </span>
              );
            })}
          </div>
          <div ref={gridRef} className="flex gap-[3px]" onMouseLeave={() => setHover(null)}>
            {grid}
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-end gap-1 font-mono text-[10px] text-faint">
        less
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className="size-[10px] rounded-[2px]" style={{ background: `var(--heat-${l})` }} />
        ))}
        more
      </div>
    </div>
  );
}
