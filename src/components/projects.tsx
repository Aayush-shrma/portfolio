import Image from "next/image";
import { projects, type Project } from "@/data/content";
import { Bar, SplitBar } from "./charts";
import { PopGroup, PopItem, PopSpan, ScrollTilt } from "./motion";
import { Pipeline } from "./pipeline";
import { Claim, Stat, Tag } from "./primitives";
import { Reveal } from "./reveal";
import { ArrowIcon } from "./icons";
import { Spotlight } from "./spotlight";

const list = [projects.agent, projects.secondBrain, projects.daylog, projects.drawzy];
const pc = (p: Project) => ({ ["--pc" as string]: p.color }) as React.CSSProperties;

function ProjectHeader({ p, n }: { p: Project; n: number }) {
  return (
    <Reveal>
    <header>
      <div className="flex items-center gap-3">
        <span className="pc-soft pc-border pc-text grid size-9 shrink-0 place-items-center rounded-lg border font-mono text-xs font-semibold">
          {String(n).padStart(2, "0")}
        </span>
        <h3 className="text-xl font-semibold tracking-tight lg:text-2xl">{p.name}</h3>
        <span className="ml-auto font-mono text-[11px] text-faint">
          {p.year} · {n}/{list.length}
        </span>
      </div>
      <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-muted text-pretty">{p.tagline}</p>
      <PopGroup className="mt-3 flex flex-wrap gap-1.5" stagger={0.04}>
        {p.stack.map((s) => (
          <PopSpan key={s}>
            <Tag>{s}</Tag>
          </PopSpan>
        ))}
      </PopGroup>
      <div className="mt-4 flex flex-wrap gap-2">
        {p.links.map((l, i) => (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noreferrer"
            className={`group/btn inline-flex h-9 items-center gap-1.5 rounded-md border px-3.5 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
              i === 0 ? "pc-soft pc-border pc-text hover:brightness-125" : "border-line text-muted hover:border-line-strong hover:text-fg"
            }`}
          >
            {l.label}
            <ArrowIcon width={13} height={13} className="transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </a>
        ))}
      </div>
    </header>
    </Reveal>
  );
}

function Panel({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <Reveal>
    <Spotlight className="pc-hover-border rounded-lg border border-line bg-surface transition-colors duration-300">
      <div className="flex items-center justify-between border-b border-line px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-faint">
        <span>{title}</span>
        {aside}
      </div>
      <div className="relative z-10 p-3">{children}</div>
    </Spotlight>
    </Reveal>
  );
}

function Screenshot({ src, alt, href, title }: { src: string; alt: string; href?: string; title: string }) {
  const img = (
    <Spotlight className="pc-hover-border rounded-lg border border-line-strong bg-surface transition-colors duration-300">
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="ml-2 truncate font-mono text-[10px] text-faint">{title}</span>
      </div>
      <Image src={src} alt={alt} width={1600} height={820} sizes="(min-width: 1024px) 940px, (min-width: 768px) 720px, 100vw" className="h-auto w-full" />
    </Spotlight>
  );
  return (
    <ScrollTilt>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className="block transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1">
          {img}
        </a>
      ) : (
        img
      )}
    </ScrollTilt>
  );
}

function StatRow({ children }: { children: React.ReactNode[] }) {
  return (
    <PopGroup className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
      {children.map((c, i) => (
        <PopItem key={i}>{c}</PopItem>
      ))}
    </PopGroup>
  );
}


function SupportAgent() {
  const p = projects.agent;
  return (
    <article id={p.id} style={pc(p)} className="scroll-mt-20 space-y-5">
      <ProjectHeader p={p} n={1} />

      <div>
        <Panel title="Intent accuracy · 6 classes" aside={<span>n = 239</span>}>
          <div className="space-y-3">
            {[
              { name: "keyword rules", v: 41.8, tone: "muted" as const },
              { name: "always predict majority", v: 55.2, tone: "muted" as const },
              { name: "few-shot LLM", v: 92.1, tone: "accent" as const },
            ].map((r, i) => (
              <div key={r.name}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className={r.tone === "accent" ? "text-fg" : "text-muted"}>{r.name}</span>
                  <Claim id="agent-report" strong={r.tone === "accent"}>
                    {r.v}%
                  </Claim>
                </div>
                <Bar pct={r.v} tone={r.tone} delay={i * 0.12} />
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-faint">
            One class is 55% of the data, so 55.2% is the floor to beat.
          </p>
        </Panel>

      </div>

      <Panel title="Auto-handle vs escalate · golden set">
        <SplitBar a={185} b={54} />
        <div className="mt-2 flex justify-between text-xs">
          <span className="text-muted">
            <span className="mr-1.5 inline-block size-2 rounded-full bg-ember/80" />
            escalate to a human <Claim id="agent-report">185</Claim>
          </span>
          <span className="text-muted">
            auto-handle <Claim id="agent-report">54</Claim>
            <span className="ml-1.5 inline-block size-2 rounded-full bg-accent" />
          </span>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-faint">
          Billing, account and safety issues always go to a person.
        </p>
      </Panel>

      <div className="rounded-lg border border-ember/30 bg-ember/[0.04] p-4">
        <div className="font-mono text-[10px] uppercase tracking-wider text-ember">The part most demos leave out</div>
        <p className="mt-2 text-[15px] leading-relaxed text-fg text-pretty">I graded the grader, and it failed.</p>
        <p className="mt-1 text-sm leading-relaxed text-muted text-pretty">
          I blind-scored 10 replies and compared with the LLM judge. It was too lenient, so I report its scores as
          unvalidated.
        </p>
        <div className="mt-4">
          <StatRow>
            {[
              <Stat key="a" value={<Claim id="agent-report">20%</Claim>} label="exact agreement" />,
              <Stat key="b" value={<Claim id="agent-report">ρ −0.46</Claim>} label="spearman vs me" />,
              <Stat key="c" value={<Claim id="agent-report">6/10</Claim>} label="judge scored higher" />,
            ]}
          </StatRow>
        </div>
      </div>
    </article>
  );
}

function SecondBrain() {
  const p = projects.secondBrain;
  return (
    <article id={p.id} style={pc(p)} className="scroll-mt-20 space-y-5">
      <ProjectHeader p={p} n={2} />
      <Screenshot src="/projects/second-brain.webp" alt="Second Brain dashboard showing indexed documents, browser logs and a recent activity timeline" title="Second Brain · Your PC's Memory Layer" />

      <StatRow>
        {[
          <Stat key="a" value={<Claim id="sb-screenshot">271</Claim>} label="documents indexed" />,
          <Stat key="b" value={<Claim id="sb-screenshot">2,405</Claim>} label="browser history logs" />,
          <Stat key="c" value={<Claim id="sb-repo">0</Claim>} label="cloud calls" />,
        ]}
      </StatRow>

      <Reveal>
      <Pipeline
        label="indexing + search pipeline"
        stages={[
          { name: "Watch", tech: "watchdog", detail: "A tray daemon watches your folders, browser history (Chrome, Edge, Firefox, Brave) and clipboard." },
          { name: "Extract", tech: "OCR · VLM", detail: "Documents are parsed directly; screenshots get OCR and a caption from a local vision model." },
          { name: "Embed", tech: "MiniLM-L6", detail: "Text is embedded locally, and an LLM auto-tags each item with topics and a summary." },
          { name: "Store", tech: "Chroma + FTS5", detail: "ChromaDB holds the vectors; SQLite FTS5 holds exact words, file names and paths." },
          { name: "Rank", tech: "hybrid", detail: "Meaning and exact matches are merged and re-ranked by recency." },
          { name: "Serve", tech: "FastAPI · WS", detail: "A React dashboard with live updates over WebSockets and a Spotlight-style search bar." },
        ]}
      />
      </Reveal>
    </article>
  );
}

function DayLog() {
  const p = projects.daylog;
  const chain = [
    { k: "your key", d: "stays in the browser, sent per request, never stored or logged" },
    { k: "shared key", d: "server's own key, capped at 20 uses per user per day" },
    { k: "no-AI fallback", d: "plain-code tidy-up, so the app still works" },
  ];
  return (
    <article id={p.id} style={pc(p)} className="scroll-mt-20 space-y-5">
      <ProjectHeader p={p} n={3} />
      <Screenshot src="/projects/daylog.webp" alt="DayLog landing page: 'Turn a messy log into a clean one', with a sample post and a year heatmap" href="https://daylog-v1.vercel.app/" title="daylog-v1.vercel.app" />

      <Panel title="Which LLM key gets used" aside={<Claim id="daylog-readme" strong={false}>bring-your-own-key</Claim>}>
        <ol className="grid gap-2 sm:grid-cols-3">
          {chain.map((c, i) => (
            <li key={c.k} className="relative rounded-md border border-line bg-surface-2 p-3">
              <span className="font-mono text-[10px] text-faint">try {i + 1}</span>
              <span className="block text-sm font-medium text-fg">{c.k}</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted">{c.d}</span>
              {i < chain.length - 1 && (
                <span aria-hidden className="absolute top-1/2 -right-2 z-10 hidden -translate-y-1/2 font-mono text-xs text-accent sm:block">
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs leading-relaxed text-faint">Streaks and the heatmap are plain code, so they work even when the model is down.</p>
      </Panel>

      <ul className="grid gap-x-6 gap-y-2 text-sm text-muted sm:grid-cols-2">
        {[
          ["Own auth", "argon2, Google sign-in, rate-limited login"],
          ["Tested", "148 tests with pytest and Vitest"],
          ["Shipped", "Docker on Render, Postgres on Neon"],
          ["Same-origin", "session cookie never goes cross-site"],
        ].map(([k, v]) => (
          <li key={k} className="border-l border-line pl-3">
            <span className="text-fg">{k}.</span> {v}
          </li>
        ))}
      </ul>
    </article>
  );
}

function Drawzy() {
  const p = projects.drawzy;
  return (
    <article id={p.id} style={pc(p)} className="scroll-mt-20 space-y-5">
      <ProjectHeader p={p} n={4} />
      <Screenshot src="/projects/drawzy.webp" alt="Drawzy in dark mode, pointing out a bug in a code editor with hand-drawn arrows and notes" href="https://github.com/Aayush-shrma/drawzy" title="Drawzy · draw on anything on your screen" />

      <StatRow>
        {[
          <Stat key="a" value={<Claim id="drawzy-release">3</Claim>} label="operating systems" />,
          <Stat key="b" value={<Claim id="drawzy-release">5</Claim>} label="installer formats" />,
          <Stat key="c" value={<Claim id="drawzy-ci">4</Claim>} label="OSes tested per build" />,
        ]}
      </StatRow>

      <ul className="grid gap-x-6 gap-y-2 text-sm text-muted sm:grid-cols-2">
        {[
          ["Out of the way", "click-through overlay above every app"],
          ["Excalidraw-compatible", "opens and saves .excalidraw files"],
          ["Wayland", "registers its shortcut through GNOME settings"],
          ["Tested before release", "CI installs and launches every build"],
        ].map(([k, v]) => (
          <li key={k} className="border-l border-line pl-3">
            <span className="text-fg">{k}.</span> {v}
          </li>
        ))}
      </ul>
    </article>
  );
}


/** Full-width hatched band between projects, so each one reads as its own block. */
function ProjectDivider({ next }: { next: Project }) {
  return (
    <div
      aria-hidden
      style={{
        ...pc(next),
        backgroundImage: "repeating-linear-gradient(-45deg, color-mix(in oklab, var(--pc) 22%, transparent) 0 1px, transparent 1px 7px)",
      }}
      className="-mx-4 my-14 h-6 border-y border-line sm:-mx-6 lg:-mx-10 lg:my-16"
    />
  );
}

/** Coloured shortcuts to each project, so you can jump straight to the one you care about. */
function ProjectIndex() {
  return (
    <nav aria-label="Projects" className="mb-12">
      <PopGroup className="grid grid-cols-2 gap-2 sm:grid-cols-4" stagger={0.08}>
      {list.map((p, i) => (
        <PopItem key={p.id}>
        <a
          href={`#${p.id}`}
          style={pc(p)}
          className="group pc-hover-border block h-full rounded-lg border border-line bg-surface p-3 transition-all duration-200 hover:-translate-y-0.5"
        >
          <span className="pc-text font-mono text-[11px]">{String(i + 1).padStart(2, "0")}</span>
          <span className="mt-1 block text-sm font-medium text-fg">{p.name}</span>
          <span className="mt-0.5 block truncate text-xs text-faint">{p.stack.slice(0, 3).join(" · ")}</span>
          <span aria-hidden className="pc-soft mt-3 block h-1 w-6 rounded-full transition-all duration-300 group-hover:w-full" style={{ backgroundColor: "var(--pc)" }} />
        </a>
        </PopItem>
      ))}
      </PopGroup>
    </nav>
  );
}

export function Projects() {
  return (
    <div>
      <ProjectIndex />
      <SupportAgent />
      <ProjectDivider next={projects.secondBrain} />
      <SecondBrain />
      <ProjectDivider next={projects.daylog} />
      <DayLog />
      <ProjectDivider next={projects.drawzy} />
      <Drawzy />
    </div>
  );
}
