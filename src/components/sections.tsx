import activity from "@/data/activity.json";
import { education, profile, pullRequests, receipts, stack } from "@/data/content";
import { FileIcon, MergeIcon } from "./icons";
import { CopyEmail } from "./live";
import { PopGroup, PopItem } from "./motion";
import { Claim, ExtLink, Stat, Tag } from "./primitives";

const fmtDate = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function OpenSource() {
  return (
    <div>
      <p className="mb-5 max-w-[60ch] text-[15px] leading-relaxed text-muted">
        Small fixes in other people&apos;s codebases: read the code, match their conventions, add the test, get it
        merged. <Claim id="oss-prs">{pullRequests.length}</Claim> merged so far.
      </p>
      <PopGroup className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface" stagger={0.12}>
        {pullRequests.map((pr) => (
          <PopItem key={pr.href}>
            <a href={pr.href} target="_blank" rel="noreferrer" className="group block px-4 py-3.5 transition-colors hover:bg-surface-2">
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <MergeIcon width={13} height={13} className="text-[#a371f7]" />
                <span className="text-muted">{pr.repo}</span>
                <span className="text-faint">#{pr.number}</span>
                <span className="ml-auto text-faint">{fmtDate(pr.merged)}</span>
              </div>
              <div className="mt-1.5 font-mono text-[13px] text-fg group-hover:text-accent">{pr.title}</div>
              <p className="mt-1 text-sm leading-relaxed text-muted">{pr.summary}</p>
              <div className="mt-2">
                <Tag>{pr.lang}</Tag>
              </div>
            </a>
          </PopItem>
        ))}
      </PopGroup>
    </div>
  );
}

export function ActivityStats() {
  const lc = activity.leetcode;
  return (
    <PopGroup className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
      <PopItem>
      <Stat value={<Claim id="leetcode">{String(lc.solved.all)}</Claim>} label="LeetCode solved">
        <div className="mt-1.5 flex gap-2 font-mono text-[10px] tabular-nums">
          <span className="text-good">{lc.solved.easy}E</span>
          <span className="text-[#f0b232]">{lc.solved.medium}M</span>
          <span className="text-ember">{lc.solved.hard}H</span>
        </div>
      </Stat>
      </PopItem>
      <PopItem>
        <Stat value={<Claim id="leetcode">{String(lc.activeDays)}</Claim>} label="LeetCode active days" />
      </PopItem>
      <PopItem>
        <Stat value={<Claim id="leetcode">{String(lc.maxStreak)}</Claim>} label="max streak (days)" />
      </PopItem>
      <PopItem>
        <Stat value={<Claim id="github">{String(activity.github.total)}</Claim>} label="GitHub contributions" />
      </PopItem>
    </PopGroup>
  );
}

export function Stack() {
  return (
    <PopGroup className="divide-y divide-line overflow-hidden rounded-lg border border-line">
      {stack.map((g) => (
        <PopItem key={g.group} className="grid gap-2 px-4 py-3 sm:grid-cols-[110px_1fr] sm:items-baseline">
          <div className="font-mono text-[11px] uppercase tracking-wider text-faint">{g.group}</div>
          <div className="flex flex-wrap gap-1.5">
            {g.items.map((s, i) => (
              <Tag key={s} tone={g.group === "Languages" && i === 0 ? "accent" : "default"}>
                {s}
              </Tag>
            ))}
          </div>
        </PopItem>
      ))}
    </PopGroup>
  );
}

export function Education() {
  return (
    <div className="space-y-5">
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="font-semibold tracking-tight">{education.school}</h3>
          <span className="font-mono text-[11px] text-faint">{education.when}</span>
        </div>
        <p className="text-sm text-muted">{education.degree}</p>
        <p className="mt-1 font-mono text-[11px] text-faint">{education.detail}</p>
      </div>
      <ul className="space-y-1.5 text-sm text-muted">
        {education.certs.map((c) => (
          <li key={c} className="flex gap-2">
            <span className="text-faint">—</span>
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Contact() {
  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-surface p-6 sm:p-8">
      <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
      <div className="relative">
        <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          Hiring a backend intern
          <br className="hidden sm:block" /> who checks their own work?
        </h2>
        <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-muted">
          I&apos;m looking for a software engineering internship (2027 batch), in Bangalore or anywhere I can relocate to.
          The fastest way to reach me is email.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <a
            href={`mailto:${profile.email}?subject=Internship%20opportunity`}
            className="inline-flex h-9 items-center rounded-md bg-fg px-4 text-sm font-medium text-bg transition-opacity hover:opacity-85"
          >
            Email me
          </a>
          <CopyEmail email={profile.email} />
          <a
            href={profile.resume}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-line px-3 text-sm text-muted transition-colors hover:border-line-strong hover:text-fg"
          >
            <FileIcon width={14} height={14} />
            Resume
          </a>
        </div>
      </div>
    </div>
  );
}

export function Receipts() {
  return (
    <div>
      <p className="mb-4 max-w-[60ch] text-sm leading-relaxed text-muted">
        Where every number above comes from. Items marked <span className="font-mono text-[12px] text-faint">*</span> are
        self-reported, with no public source yet, and are labelled that way wherever they appear. Activity stats were
        snapshotted on {fmtDate(activity.fetchedAt.slice(0, 10))}.
      </p>
      <ol className="space-y-1.5 font-mono text-[12px]">
        {receipts.map((r, i) => (
          <li key={r.id} id={`receipt-${i + 1}`} className="flex scroll-mt-24 gap-3 rounded px-1 target:bg-accent-soft">
            <span className={`w-8 shrink-0 tabular-nums ${r.kind === "self" ? "text-faint" : "text-accent"}`}>
              [{i + 1}
              {r.kind === "self" ? "*" : ""}]
            </span>
            {r.href ? (
              <ExtLink href={r.href} className="font-mono text-[12px]">
                {r.label}
              </ExtLink>
            ) : (
              <span className="text-faint">{r.label}</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
