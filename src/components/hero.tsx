import Image from "next/image";
import { profile } from "@/data/content";
import { FileIcon, GitHubIcon, LeetCodeIcon, LinkedInIcon, MailIcon, XIcon } from "./icons";
import { LocalTime } from "./live";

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
        className="pointer-events-none absolute -top-10 right-[-6rem] size-80 animate-[drift_18s_ease-in-out_infinite_reverse] rounded-full will-change-transform bg-accent opacity-[0.06] blur-3xl dark:opacity-[0.1]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 size-72 animate-[drift_14s_ease-in-out_infinite] rounded-full will-change-transform bg-ember opacity-[0.07] blur-3xl dark:opacity-[0.12]"
      />
      <div className="relative px-4 pt-12 pb-10 sm:px-6 sm:pt-16 lg:px-10 lg:pt-20 lg:pb-14">
          <div className="rise flex items-center gap-4">
            <div className="popin relative">
            <div className="relative animate-[float_5s_ease-in-out_infinite_0.7s]">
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
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px] lg:text-[34px]">{profile.name}</h1>
              <p className="font-mono text-xs text-muted sm:text-[13px]">
                {profile.role} <span className="text-faint">·</span> <LocalTime timeZone={profile.timezone} />
              </p>
            </div>
          </div>

          <p className="rise mt-8 max-w-[52ch] text-[15px] leading-relaxed text-muted text-pretty [animation-delay:80ms] sm:text-base lg:text-[17px]">
            CS undergrad (B.Tech 2027) building <span className="text-fg">backend systems in Python</span> and full-stack
            apps with the MERN stack. I measure results before I report them.
          </p>

          <div className="rise mt-8 flex flex-wrap items-center gap-2 [animation-delay:160ms]">
            <span className="inline-flex items-center gap-2 rounded-full border border-good/30 bg-good/10 px-3 py-1 font-mono text-[11px] text-good">
              <span className="size-1.5 rounded-full bg-good" />
              {profile.status}
            </span>
            <span className="font-mono text-[11px] text-faint">{profile.location}</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-1.5">
            {socials.map(({ href, label, icon: Icon }, i) => (
              <a
                style={{ animationDelay: `${280 + i * 60}ms` }}
                key={label}
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                aria-label={label}
                title={label}
                className="popin grid size-9 place-items-center rounded-md border border-line bg-surface text-muted transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 hover:border-line-strong hover:text-fg active:scale-90"
              >
                <Icon />
              </a>
            ))}
            <a
              href={profile.resume}
              className="popin ml-1 inline-flex h-9 items-center gap-2 rounded-md bg-fg px-3 text-sm font-medium text-bg [animation-delay:600ms] transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 active:scale-95"
            >
              <FileIcon width={14} height={14} />
              Resume
            </a>
          </div>
      </div>
    </div>
  );
}
