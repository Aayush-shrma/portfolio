import { Activity } from "@/components/activity";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { RequestTrace } from "@/components/live";
import { Section } from "@/components/primitives";
import { Projects } from "@/components/projects";
import { ActivityStats, Contact, Education, OpenSource, Receipts, Stack } from "@/components/sections";
import { profile } from "@/data/content";

const builtAt = new Date().toISOString().slice(0, 10);

export default function Home() {
  return (
    <div className="dot-grid min-h-dvh">
      <div className="mx-auto min-h-dvh max-w-3xl bg-bg sm:border-x sm:border-line">
        <Header />
        <main>
          <Hero />

          <Section id="work" index="01" label="work" title="Things I built, and how I know they work">
            <Projects />
          </Section>

          <Section id="oss" index="02" label="open source" title="Merged upstream">
            <OpenSource />
          </Section>

          <Section id="activity" index="03" label="activity" title="Showing up, most days">
            <Activity />
            <ActivityStats />
          </Section>

          <Section id="stack" index="04" label="stack" title="What I reach for">
            <Stack />
          </Section>

          <Section id="education" index="05" label="education">
            <Education />
          </Section>

          <Section id="contact" index="06" label="contact">
            <Contact />
          </Section>

          <Section id="receipts" index="07" label="receipts" title="Receipts">
            <Receipts />
          </Section>
        </main>

        <footer className="border-t border-line">
          <div className="hatch h-6 border-b border-line" aria-hidden />
          <div className="space-y-2 px-4 py-5 sm:px-6">
            <RequestTrace builtAt={builtAt} />
            <p className="font-mono text-[11px] text-faint">
              © {new Date().getFullYear()} {profile.name}. Text, screenshots and resume are mine; the{" "}
              <a href="https://github.com/Aayush-shrma/portfolio" target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-muted hover:underline">
                code
              </a>{" "}
              is MIT.
            </p>
            <p className="font-mono text-[11px] text-faint">
              No cookies and no third-party trackers. Page views are counted anonymously with Vercel Web Analytics; the
              only thing stored is your theme choice, in your own browser.
              Avatar is fan art of Yato from <i>Noragami</i> (Adachitoka); rights belong to their owners.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
