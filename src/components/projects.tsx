import Image from "next/image";
import { projects, type Project } from "@/data/content";
import { Bar, SplitBar } from "./charts";
import { PopGroup, PopItem, ScrollTilt } from "./motion";
import { Pipeline } from "./pipeline";
import { Claim, ExtLink, Stat, Tag } from "./primitives";
import { Reveal } from "./reveal";

function ProjectHeader({ p, n }: { p: Project; n: number }) {
  return (
    <Reveal>
    <header>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-lg font-semibold tracking-tight">
          <span className="mr-2 font-mono text-xs font-normal text-faint">P{n}</span>
          {p.name}
        </h3>
        <span className="font-mono text-[11px] text-faint">{p.year}</span>
      </div>
      <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-muted text-pretty">{p.tagline}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {p.stack.map((s) => (
          <Tag key={s}>{s}</Tag>
        ))}
      </div>
      <div className="mt-3 flex gap-4">
        {p.links.map((l) => (
          <ExtLink key={l.href} href={l.href}>
            {l.label}
          </ExtLink>
        ))}
      </div>
    </header>
    </Reveal>
  );
}

function Panel({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <Reveal className="rounded-lg border border-line bg-surface transition-colors duration-300 hover:border-line-strong">
      <div className="flex items-center justify-between border-b border-line px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-faint">
        <span>{title}</span>
        {aside}
      </div>
      <div className="p-3">{children}</div>
    </Reveal>
  );
}

function Screenshot({ src, alt, href, title }: { src: string; alt: string; href?: string; title: string }) {
  const img = (
    <div className="overflow-hidden rounded-lg border border-line-strong bg-surface">
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="ml-2 truncate font-mono text-[10px] text-faint">{title}</span>
      </div>
      <Image src={src} alt={alt} width={1600} height={820} sizes="(min-width: 768px) 720px, 100vw" className="h-auto w-full" />
    </div>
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

const funnel = [
  { label: "raw support tweets", value: 2_800_000, text: "2.8M" },
  { label: "AppleSupport rows", value: 213_000, text: "~213k" },
  { label: "issue → reply pairs", value: 106_000, text: "~106k" },
  { label: "known-good resolutions (RAG index)", value: 3_000, text: "~3,000" },
  { label: "hand-labeled golden set", value: 239, text: "239" },
];
const logPct = (v: number) => (Math.log10(v) / Math.log10(funnel[0].value)) * 100;

function SupportAgent() {
  const p = projects.agent;
  return (
    <article id={p.id} className="scroll-mt-20 space-y-5">
      <ProjectHeader p={p} n={1} />

      <div className="grid gap-3 sm:grid-cols-2">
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
            One class is 55% of the data, so 55.2% is the floor. Any accuracy claim has to beat that first.
          </p>
        </Panel>

        <Panel title="Data funnel · log scale">
          <ul className="space-y-2">
            {funnel.map((f) => (
              <li key={f.label}>
                <div className="mb-1 flex justify-between gap-2 text-xs">
                  <span className="truncate text-muted">{f.label}</span>
                  <Claim id="agent-readme" strong={false}>
                    {f.text}
                  </Claim>
                </div>
                <div className="h-1.5 rounded-full bg-line">
                  <div className="h-full rounded-full bg-accent/70" style={{ width: `${logPct(f.value)}%` }} />
                </div>
              </li>
            ))}
          </ul>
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
          Conservative on purpose. Billing, account access and hardware-safety issues always go to a person. A wrong
          auto-reply costs more than a slow one.
        </p>
      </Panel>

      <div className="rounded-lg border border-ember/30 bg-ember/[0.04] p-4">
        <div className="font-mono text-[10px] uppercase tracking-wider text-ember">The part most demos leave out</div>
        <p className="mt-2 text-[15px] leading-relaxed text-fg text-pretty">I graded the grader, and it failed.</p>
        <p className="mt-1 text-sm leading-relaxed text-muted text-pretty">
          I scored 10 generated replies myself, blind, and compared them with the LLM judge&apos;s scores. The judge was
          lenient and couldn&apos;t rank quality, so its scores are reported as unvalidated instead of being passed off as
          results.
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
        <p className="mt-3 text-xs text-faint">
          Also documented: <Claim id="agent-report" strong={false}>5</Claim> failure modes and <Claim id="agent-decisions" strong={false}>15</Claim> non-obvious design
          decisions.
        </p>
      </div>
    </article>
  );
}

function SecondBrain() {
  const p = projects.secondBrain;
  return (
    <article id={p.id} className="scroll-mt-20 space-y-5">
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
          {
            name: "Watch",
            tech: "watchdog",
            detail: (
              <>
                A background tray daemon watches Desktop, Documents and Downloads in real time and pulls browser history from{" "}
                <span className="text-fg">Chrome, Edge, Firefox and Brave</span>, plus the clipboard. A single-instance
                lockfile stops two daemons fighting over one index, and CPU throttling keeps it out of the way.
              </>
            ),
          },
          {
            name: "Extract",
            tech: "OCR · VLM",
            detail: (
              <>
                PDF, DOCX, PPTX, code and plain text are parsed directly. Screenshots and images go through{" "}
                <span className="text-fg">Tesseract OCR</span> and get a caption from a local vision model (Qwen2.5-VL), so
                &ldquo;that receipt I screenshotted&rdquo; is findable.
              </>
            ),
          },
          {
            name: "Embed",
            tech: "MiniLM-L6",
            detail: (
              <>
                Text chunks are embedded locally with <span className="text-fg">sentence-transformers all-MiniLM-L6-v2</span>.
                An async LLM pass auto-tags each item with categories, topics and a summary.
              </>
            ),
          },
          {
            name: "Store",
            tech: "Chroma + FTS5",
            detail: (
              <>
                Two indexes over the same items: <span className="text-fg">ChromaDB</span> for vectors and{" "}
                <span className="text-fg">SQLite FTS5</span> for exact words, file names and paths. Metadata, exclusions and
                chat logs live in SQLite too.
              </>
            ),
          },
          {
            name: "Rank",
            tech: "hybrid",
            detail: (
              <>
                Vector hits catch meaning (e.g. &ldquo;tax stuff&rdquo; can surface a file named{" "}
                <span className="font-mono text-xs">ITR_2025.pdf</span>), FTS5 catches exact terms. Results are merged and <span className="text-fg">re-ranked by recency</span>. If
                Chroma is unavailable, a NumPy cosine-similarity fallback keeps semantic search working.
              </>
            ),
          },
          {
            name: "Serve",
            tech: "FastAPI · WS",
            detail: (
              <>
                FastAPI serves a React dashboard. Tagging progress streams over <span className="text-fg">WebSockets</span>,
                so new items appear live. Q&amp;A runs on Ollama and cites the files it used. A global hotkey opens a
                Spotlight-style search bar.
              </>
            ),
          },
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
    <article id={p.id} className="scroll-mt-20 space-y-5">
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
        <p className="mt-3 text-xs leading-relaxed text-faint">
          The LLM sits behind one function. Streaks, heatmap levels and counts are plain code, so they&apos;re right even
          when the model is down.
        </p>
      </Panel>

      <ul className="grid gap-x-6 gap-y-2 text-sm text-muted sm:grid-cols-2">
        {[
          ["Own auth", "email + password with argon2, Google sign-in, hashed verification tokens, rate-limited login"],
          ["Same-origin by design", "FastAPI serves the build; Vercel rewrites proxy to Render so the session cookie never goes cross-site"],
          ["Shipped", "multi-stage Dockerfile, Postgres on Neon in prod, SQLite locally"],
          ["Tested", "pytest with network mocked; Vitest for the heatmap and form validation"],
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
    <article id={p.id} className="scroll-mt-20 space-y-5">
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
          ["Out of the way", "a transparent, click-through window above every app; one hotkey switches between passing clicks through and drawing"],
          ["Excalidraw-compatible", "the same hand-drawn shapes and pressure-smoothed pen, and it opens and saves .excalidraw files"],
          ["Wayland", "apps can't grab global hotkeys there, so on GNOME it registers the shortcut in the desktop's own keyboard settings"],
          ["Tested before release", "CI installs the real .deb on Ubuntu and .rpm on Fedora and launches the app before anything ships"],
        ].map(([k, v]) => (
          <li key={k} className="border-l border-line pl-3">
            <span className="text-fg">{k}.</span> {v}
          </li>
        ))}
      </ul>
    </article>
  );
}

function Valorant() {
  const p = projects.valorant;
  return (
    <article id={p.id} className="scroll-mt-20 rounded-lg border border-dashed border-line-strong p-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-semibold tracking-tight">
          <span className="mr-2 font-mono text-xs font-normal text-faint">P5</span>
          {p.name}
        </h3>
        <span className="font-mono text-[11px] text-faint">{p.year}</span>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        {p.tagline} Designed, modelled and built solo, with API responses under{" "}
        <Claim id="valor-bench">200 ms</Claim> in local benchmarks.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {p.stack.map((s) => (
          <Tag key={s}>{s}</Tag>
        ))}
        <ExtLink href={p.links[0].href} className="ml-auto">
          GitHub
        </ExtLink>
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <div className="space-y-14">
      <SupportAgent />
      <SecondBrain />
      <DayLog />
      <Drawzy />
      <Valorant />
    </div>
  );
}
