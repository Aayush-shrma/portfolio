// A tiny lexical search over the site, in the spirit of Second Brain's FTS5 half:
// tokenise, drop stop-words, score weighted field hits with prefix and fuzzy matches.

export type Doc = {
  title: string;
  kind: "section" | "project" | "skill" | "oss" | "link";
  /** one-line answer shown under the title */
  hint: string;
  href: string;
  keywords: string;
};

export const docs: Doc[] = [
  { kind: "section", title: "Work", hint: "Five projects, each with its numbers and where they came from", href: "#work", keywords: "projects built work portfolio" },
  { kind: "section", title: "Open source", hint: "Merged PRs to matterbridge and laya-guard", href: "#oss", keywords: "open source oss pull requests contributions merged" },
  { kind: "section", title: "Activity", hint: "LeetCode + GitHub heatmap for the last year", href: "#activity", keywords: "leetcode dsa algorithms heatmap streak github contributions consistency" },
  { kind: "section", title: "Stack", hint: "Languages, frameworks, databases, tools", href: "#stack", keywords: "skills stack technologies languages tools" },
  { kind: "section", title: "Receipts", hint: "Every source behind every number on this page", href: "#receipts", keywords: "receipts sources citations proof evidence" },
  { kind: "section", title: "Contact", hint: "Email, resume, availability", href: "#contact", keywords: "contact hire email reach resume cv internship available" },

  { kind: "project", title: "AI Support Agent", hint: "92.1% intent accuracy vs 55.2% baseline · RAG · LLM judge check", href: "#ai-support-agent", keywords: "llm rag classification intent few-shot prompting groq chromadb eval evaluation judge baseline support tickets apple twitter python pandas" },
  { kind: "project", title: "Second Brain", hint: "Local hybrid search over files, history, clipboard", href: "#second-brain", keywords: "fastapi react sqlite fts5 chromadb vector hybrid search ollama ocr embeddings watchdog websockets async local privacy desktop daemon" },
  { kind: "project", title: "DayLog", hint: "Live #100DaysOfCode logger · FastAPI + Postgres", href: "#daylog", keywords: "fastapi postgres postgresql neon sqlalchemy react typescript tailwind auth argon2 oauth google gemini groq deployed live vercel render docker pytest vitest heatmap streak" },
  { kind: "project", title: "Drawzy", hint: "Draw on your screen · Windows, macOS and Linux", href: "#drawzy", keywords: "electron desktop app javascript canvas excalidraw overlay hotkey linux wayland macos windows ci github actions installer release" },
  { kind: "project", title: "Valorant Tracker", hint: "Flask + MongoDB stats tracker", href: "#valorant-tracker", keywords: "flask mongodb rest api mvc javascript games valorant stats" },

  { kind: "skill", title: "Python", hint: "Primary language: every backend here", href: "#stack", keywords: "python" },
  { kind: "skill", title: "FastAPI", hint: "Used in Second Brain and DayLog", href: "#second-brain", keywords: "fastapi api backend rest" },
  { kind: "skill", title: "PostgreSQL", hint: "DayLog runs on Postgres (Neon) in production", href: "#daylog", keywords: "postgres postgresql sql database neon" },
  { kind: "skill", title: "SQLite FTS5", hint: "Full-text half of Second Brain's hybrid search", href: "#second-brain", keywords: "sqlite fts5 full text search sql" },
  { kind: "skill", title: "ChromaDB", hint: "Vector store in Second Brain and the Support Agent", href: "#second-brain", keywords: "chromadb vector database embeddings semantic" },
  { kind: "skill", title: "MongoDB", hint: "Valorant Tracker's datastore", href: "#valorant-tracker", keywords: "mongodb nosql database" },
  { kind: "skill", title: "Async + WebSockets", hint: "Second Brain streams tagging progress live to React", href: "#second-brain", keywords: "async asyncio websockets realtime streaming concurrency" },
  { kind: "skill", title: "LLM evaluation", hint: "Baselines, a golden set, and a judge checked against humans", href: "#ai-support-agent", keywords: "evaluation eval metrics baseline judge spearman human golden set testing" },
  { kind: "skill", title: "Auth", hint: "DayLog: argon2, Google sign-in, hashed tokens, CSRF origin check", href: "#daylog", keywords: "auth authentication security argon2 oauth google csrf cookies sessions rate limiting" },
  { kind: "skill", title: "TypeScript", hint: "DayLog frontend; matterbridge PR", href: "#daylog", keywords: "typescript ts javascript" },
  { kind: "skill", title: "Testing", hint: "pytest + Vitest in DayLog; regression test in matterbridge", href: "#daylog", keywords: "testing tests pytest vitest regression" },
  { kind: "skill", title: "Docker / deploy", hint: "DayLog: multi-stage Dockerfile on Render, Vercel rewrites", href: "#daylog", keywords: "docker deploy deployment devops render vercel aws cloud" },

  { kind: "oss", title: "matterbridge #656", hint: "fix: initialize thermostat running state for presets", href: "#oss", keywords: "matterbridge typescript thermostat fix pr open source" },
  { kind: "oss", title: "laya-guard #61", hint: "refactor(log): rename verdict log field to match the API", href: "#oss", keywords: "laya-guard python refactor log pr open source" },

  { kind: "link", title: "GitHub", hint: "github.com/Aayush-shrma", href: "https://github.com/Aayush-shrma", keywords: "github code repos" },
  { kind: "link", title: "LinkedIn", hint: "linkedin.com/in/aayush-sharma-11374b411", href: "https://www.linkedin.com/in/aayush-sharma-11374b411/", keywords: "linkedin" },
  { kind: "link", title: "X / Twitter", hint: "@Aayush9139 · daily build logs", href: "https://x.com/Aayush9139", keywords: "x twitter tweets logs 100daysofcode" },
  { kind: "link", title: "LeetCode", hint: "Aayush9139", href: "https://leetcode.com/u/Aayush9139/", keywords: "leetcode dsa" },
  { kind: "link", title: "Resume (PDF)", hint: "One page", href: "/resume.pdf", keywords: "resume cv pdf download" },
];

const STOP = new Set(
  "a an the is are was were be been do does did has have had he his him i me my you your of in on at to for with and or any ever used use using show tell about what which who where how can could does know knows worked work with".split(" "),
);

const tokenize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9#+.\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t && !STOP.has(t));

function isSubsequence(q: string, word: string) {
  let i = 0;
  for (const ch of word) if (ch === q[i]) i++;
  return i === q.length;
}

function termScore(term: string, doc: Doc): number {
  const title = doc.title.toLowerCase();
  const words = `${title} ${doc.keywords}`.split(/\s+/);
  if (words.includes(term)) return title.includes(term) ? 1 : 0.85;
  if (words.some((w) => w.startsWith(term))) return 0.7;
  if (term.length >= 3 && words.some((w) => w.includes(term))) return 0.5;
  if (term.length >= 3 && words.some((w) => w.length <= term.length + 4 && isSubsequence(term, w))) return 0.25;
  return 0;
}

export function search(query: string) {
  const terms = tokenize(query);
  if (!terms.length) return docs.filter((d) => d.kind === "section" || d.kind === "project").map((doc) => ({ doc, score: null as number | null }));
  return docs
    .map((doc) => {
      const per = terms.map((t) => termScore(t, doc));
      const hits = per.filter(Boolean).length;
      // average term score, lightly rewarding docs that match more of the query
      const score = (per.reduce((a, b) => a + b, 0) / terms.length) * (0.85 + 0.15 * (hits / terms.length));
      return { doc, score };
    })
    .filter((r) => r.score > 0.12)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}
