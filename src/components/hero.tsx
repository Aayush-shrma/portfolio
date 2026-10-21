import Image from "next/image";
import { profile } from "@/data/content";
import { FileIcon, GitHubIcon, LeetCodeIcon, LinkedInIcon, MailIcon, XIcon } from "./icons";
import { LocalTime } from "./live";
import { HeroParallax, PopGroup, PopItem } from "./motion";
import { Claim } from "./primitives";

const socials = [
  { href: profile.links.github, label: "GitHub", icon: GitHubIcon },
  { href: profile.links.linkedin, label: "LinkedIn", icon: LinkedInIcon },
  { href: profile.links.x, label: "X", icon: XIcon },
  { href: profile.links.leetcode, label: "LeetCode", icon: LeetCodeIcon },
  { href: `mailto:${profile.email}`, label: "Email", icon: MailIcon },
];

export function Hero() {
  return (
    <div id="top" className="relative overflow-hidden">
      {/* ember glow, borrowed from the avatar's sky */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 size-72 animate-[drift_14s_ease-in-out_infinite] rounded-full bg-ember opacity-[0.07] blur-3xl dark:opacity-[0.12]"
      />
      <HeroParallax>
        <PopGroup className="relative px-4 pt-12 pb-10 sm:px-6 sm:pt-16" stagger={0.09}>
          <PopItem className="flex items-center gap-4">
            <div className="relative">
              <Image
                src="/avatar.webp"
                alt="Avatar: anime-style portrait with glowing blue eyes on a red sky"
                width={72}
                height={72}
                priority
                className="size-16 rounded-xl border border-line-strong object-cover transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:scale-110 hover:-rotate-3 sm:size-[72px]"
              />
              <span className="absolute -right-1 -bottom-1 flex size-3.5 items-center justify-center rounded-full bg-bg">
                <span className="size-2 animate-pulse rounded-full bg-good" />
              </span>
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{profile.name}</h1>
              <p className="font-mono text-xs text-muted sm:text-[13px]">
                {profile.role} <span className="text-faint">·</span> <LocalTime timeZone={profile.timezone} />
              </p>
            </div>
          </PopItem>

          <PopItem>
            <p className="mt-8 max-w-[58ch] text-[15px] leading-relaxed text-muted text-pretty sm:text-base">
              I build backend systems in Python: <span className="text-fg">APIs, async pipelines and LLM apps</span>. And I
              check that they actually work. I compare against a baseline before claiming accuracy, and I test the AI
              grader against my own ratings before trusting its scores.
            </p>
          </PopItem>

          <PopItem>
            <div className="mt-6 max-w-[58ch] rounded-lg border border-dashed border-line-strong px-4 py-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-faint">how to read this page</div>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Every number links to its source. For example, my support-ticket classifier hit{" "}
                <Claim id="agent-report">92.1%</Claim> accuracy. Hover or tap the{" "}
                <span className="font-mono text-[12px] text-accent">[1]</span> to see where that number comes from.
              </p>
            </div>
          </PopItem>

          <PopItem className="mt-8 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-good/30 bg-good/10 px-3 py-1 font-mono text-[11px] text-good">
              <span className="size-1.5 rounded-full bg-good" />
              {profile.status}
            </span>
            <span className="font-mono text-[11px] text-faint">{profile.location}</span>
          </PopItem>

          <PopItem className="mt-6 flex flex-wrap items-center gap-1.5">
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                aria-label={label}
                title={label}
                className="grid size-9 place-items-center rounded-md border border-line bg-surface text-muted transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 hover:border-line-strong hover:text-fg active:scale-90"
              >
                <Icon />
              </a>
            ))}
            <a
              href={profile.resume}
              className="ml-1 inline-flex h-9 items-center gap-2 rounded-md bg-fg px-3 text-sm font-medium text-bg transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 active:scale-95"
            >
              <FileIcon width={14} height={14} />
              Resume
            </a>
          </PopItem>
        </PopGroup>
      </HeroParallax>
    </div>
  );
}
