import { receipts, receiptNumber } from "@/data/content";
import { ArrowIcon } from "./icons";
import { CountUp, DrawLine, WordReveal } from "./motion";
import { ReceiptMark } from "./receipt-mark";
import { Reveal } from "./reveal";

export function Section({
  id,
  index,
  label,
  title,
  children,
}: {
  id: string;
  index: string;
  label: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id}>
      <DrawLine />
      <Reveal className="flex items-center justify-between px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-faint sm:px-6 lg:px-10">
        <span>
          <span className="text-accent">{index}</span> / {label}
        </span>
        <a href={`#${id}`} className="hover:text-fg" aria-label={`Link to ${label}`}>
          #
        </a>
      </Reveal>
      <DrawLine />
      <div className="px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
        {title && (
          <h2 className="mb-6 text-xl font-semibold tracking-tight text-balance sm:text-2xl">
            <WordReveal text={title} />
          </h2>
        )}
        <Reveal delay={0.1}>{children}</Reveal>
      </div>
    </section>
  );
}

/**
 * A number with a receipt: renders the value plus a numbered superscript that
 * links to the receipts list, with the source named in a hover/focus card.
 */
export function Claim({ id, children, strong = true }: { id: string; children: React.ReactNode; strong?: boolean }) {
  const n = receiptNumber(id);
  const r = receipts[n - 1];
  if (!r) throw new Error(`Unknown receipt: ${id}`);
  return (
    <span className="inline">
      <span className={strong ? "font-medium text-fg tabular-nums" : "tabular-nums"}>
        {typeof children === "string" ? <CountUp text={children} /> : children}
      </span>
      <ReceiptMark n={n} label={r.label} self={r.kind === "self"} />
    </span>
  );
}

export function Tag({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "accent" }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[11px] leading-none transition-colors duration-200 hover:border-line-strong hover:text-fg ${
        tone === "accent" ? "border-accent/30 bg-accent-soft text-accent" : "border-line bg-surface-2 text-muted"
      }`}
    >
      {children}
    </span>
  );
}

export function ExtLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className={`group/link inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg ${className}`}
    >
      {children}
      {external && <ArrowIcon width={12} height={12} className="transition-transform group-hover/link:-translate-y-px group-hover/link:translate-x-px" />}
    </a>
  );
}

export function Stat({ value, label, children }: { value: React.ReactNode; label: string; children?: React.ReactNode }) {
  return (
    <div className="h-full bg-surface px-4 py-3 transition-colors duration-300 hover:bg-surface-2">
      <div className="text-lg font-semibold tracking-tight tabular-nums">{value}</div>
      <div className="mt-0.5 font-mono text-[11px] text-faint">{label}</div>
      {children}
    </div>
  );
}
