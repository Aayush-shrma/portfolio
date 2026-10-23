// Everything the site says lives here. Every number cites a receipt by id;
// receipts render as numbered footnotes and as the list at the bottom of the page.

export const profile = {
  name: "Aayush Sharma",
  handle: "aayush",
  role: "Backend Python developer",
  status: "Open to SWE internships · 2027 batch",
  location: "India · open to Bangalore / relocation",
  timezone: "Asia/Kolkata",
  email: "aayushsharma9851@gmail.com",
  resume: "/resume.pdf",
  links: {
    github: "https://github.com/Aayush-shrma",
    linkedin: "https://www.linkedin.com/in/aayush-sharma-11374b411/",
    x: "https://x.com/Aayush9139",
    leetcode: "https://leetcode.com/u/Aayush9139/",
  },
};

export type Receipt = {
  id: string;
  label: string;
  href?: string;
  /** self-reported claims have no public source; they're marked as such */
  kind: "source" | "self";
};

export const receipts: Receipt[] = [
  { id: "agent-report", kind: "source", label: "AI Support Agent · report.md (results, baselines, judge check)", href: "https://github.com/Aayush-shrma/AI-support-agent/blob/main/report.md" },
  { id: "agent-readme", kind: "source", label: "AI Support Agent · README (pipeline, dataset sizes)", href: "https://github.com/Aayush-shrma/AI-support-agent" },
  { id: "agent-decisions", kind: "source", label: "AI Support Agent · decision_log.md (15 design decisions)", href: "https://github.com/Aayush-shrma/AI-support-agent/blob/main/decision_log.md" },
  { id: "sb-screenshot", kind: "self", label: "Second Brain · dashboard screenshot from my machine (shown above)" },
  { id: "sb-repo", kind: "source", label: "Second Brain · repository", href: "https://github.com/Aayush-shrma/Second-brain" },
  { id: "daylog-readme", kind: "source", label: "DayLog · README (architecture, key priority, auth)", href: "https://github.com/Aayush-shrma/daylog-v1" },
  { id: "drawzy-release", kind: "source", label: "Drawzy · v1.2.0 release (installers for Windows, macOS and Linux)", href: "https://github.com/Aayush-shrma/drawzy/releases/tag/v1.2.0" },
  { id: "drawzy-ci", kind: "source", label: "Drawzy · build.yml (CI that installs and launch-tests every build)", href: "https://github.com/Aayush-shrma/drawzy/blob/main/.github/workflows/build.yml" },
  { id: "valor-bench", kind: "self", label: "Valorant Tracker · local benchmark, not published" },
  { id: "oss-prs", kind: "source", label: "GitHub · merged pull requests by Aayush-shrma", href: "https://github.com/search?q=author%3AAayush-shrma+is%3Apr+is%3Amerged&type=pullrequests" },
  { id: "leetcode", kind: "source", label: "LeetCode · profile Aayush9139 (snapshot at build time)", href: "https://leetcode.com/u/Aayush9139/" },
  { id: "github", kind: "source", label: "GitHub · contribution calendar (snapshot at build time)", href: "https://github.com/Aayush-shrma" },
];

export const receiptNumber = (id: string) => receipts.findIndex((r) => r.id === id) + 1;

export type Project = {
  id: string;
  name: string;
  tagline: string;
  year: string;
  stack: string[];
  links: { label: string; href: string }[];
};

export const projects: Record<"agent" | "secondBrain" | "daylog" | "drawzy" | "valorant", Project> = {
  agent: {
    id: "ai-support-agent",
    name: "AI Support Agent",
    tagline: "Classifies Apple support tweets, drafts grounded replies, and decides when a human should take over. Then I graded my own grader.",
    year: "2026",
    stack: ["Python", "Groq", "gpt-oss-20b", "ChromaDB", "pandas", "SciPy"],
    links: [
      { label: "GitHub", href: "https://github.com/Aayush-shrma/AI-support-agent" },
      { label: "Report", href: "https://github.com/Aayush-shrma/AI-support-agent/blob/main/report.md" },
    ],
  },
  secondBrain: {
    id: "second-brain",
    name: "Second Brain",
    tagline: "A memory layer for my PC. It indexes files, screenshots, browser history and clipboard, then lets me search all of it in plain English. Nothing leaves the machine.",
    year: "2026",
    stack: ["FastAPI", "React", "SQLite FTS5", "ChromaDB", "Ollama", "sentence-transformers", "watchdog", "WebSockets"],
    links: [{ label: "GitHub", href: "https://github.com/Aayush-shrma/Second-brain" }],
  },
  daylog: {
    id: "daylog",
    name: "DayLog",
    tagline: "Write a messy #100DaysOfCode log and get back tidy bullets, a tweet-ready draft, a streak and a heatmap. It's deployed and people can use it.",
    year: "2026",
    stack: ["FastAPI", "SQLAlchemy 2.0", "Postgres (Neon)", "React", "TypeScript", "Tailwind v4", "Gemini / Groq"],
    links: [
      { label: "Live", href: "https://daylog-v1.vercel.app/" },
      { label: "GitHub", href: "https://github.com/Aayush-shrma/daylog-v1" },
    ],
  },
  drawzy: {
    id: "drawzy",
    name: "Drawzy",
    tagline: "Press Ctrl+Shift+D and draw on anything on your screen, with Excalidraw-style tools. A desktop app for Windows, macOS and Linux that people download and install.",
    year: "2026",
    stack: ["JavaScript", "Electron", "Canvas", "Rough.js", "electron-builder", "GitHub Actions"],
    links: [
      { label: "Download", href: "https://github.com/Aayush-shrma/drawzy/releases/latest" },
      { label: "GitHub", href: "https://github.com/Aayush-shrma/drawzy" },
    ],
  },
  valorant: {
    id: "valorant-tracker",
    name: "Valorant Tracker",
    tagline: "A Flask + MongoDB stats tracker for me and my friends: match history, per-player stats, win rates.",
    year: "2025",
    stack: ["Flask", "MongoDB", "JavaScript", "REST", "MVC"],
    links: [{ label: "GitHub", href: "https://github.com/Aayush-shrma/valorstat" }],
  },
};

export const pullRequests = [
  {
    repo: "Luligu/matterbridge",
    number: 656,
    title: "fix: initialize thermostat running state for presets",
    summary: "The presets thermostat cluster left thermostatRunningState uninitialized, unlike the plain thermostat. I set all seven running-state flags to off at creation and added a regression test.",
    lang: "TypeScript",
    merged: "2026-10-19",
    href: "https://github.com/Luligu/matterbridge/pull/656",
  },
  {
    repo: "scs0209/laya-guard",
    number: 61,
    title: "refactor(log): name the verdict log field verdict_source, like the API",
    summary: "Renamed the log field `via` to `verdict_source` to match the API, keeping a read fallback so old log entries still parse in the CLI and dashboard. Tests and CHANGELOG updated.",
    lang: "Python",
    merged: "2026-10-15",
    href: "https://github.com/scs0209/laya-guard/pull/61",
  },
];

export const stack = [
  { group: "Languages", items: ["Python", "Java", "JavaScript", "TypeScript", "SQL"] },
  { group: "Backend", items: ["FastAPI", "Django", "Flask", "Node.js", "Express", "REST", "WebSockets", "async"] },
  { group: "Data", items: ["PostgreSQL", "MySQL", "MongoDB", "SQLite FTS5", "ChromaDB", "SQLAlchemy"] },
  { group: "AI / LLM", items: ["RAG", "few-shot prompting", "embeddings", "LLM-as-judge", "Groq", "Ollama", "sentence-transformers"] },
  { group: "Tools", items: ["Git", "Docker", "Postman", "AWS (EC2, S3, IAM, VPC)", "Vercel", "Render", "pytest", "React", "Tailwind"] },
];

export const education = {
  degree: "B.Tech, Computer Science and Engineering",
  school: "Parul University",
  when: "Expected 2027",
  detail: "CGPA 7.09 · Class 12: 81.25% · Class 10: 100%",
  certs: [
    "NPTEL · Computer Networking (OSI, TCP/IP, routing, network security)",
    "AWS Fundamentals · EC2, S3, IAM, VPC",
  ],
};
