import type { Metadata } from "next";
import Link from "next/link";
import { TOURS } from "@content/tours";
import { LESSONS } from "@/lessons/registry";
import { StatusPill } from "@/components/catalog/LearnIndex";

export const metadata: Metadata = { title: "About", description: "Mission, privacy pledge, how the science is checked, sources and architecture." };

export default function AboutPage() {
  return (
    <main id="main" className="paper min-h-[calc(100dvh-3.5rem)]">
      <article className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10">
        <header>
          <h1 className="font-display text-4xl font-extrabold">About Nodal</h1>
          <p className="mt-2 text-lg text-ink-2">
            A free place to understand physics by watching it happen, for students aged about 13 to 18. Every lesson explains first, then hands you the controls.
          </p>
        </header>

        <section>
          <h2 className="font-display text-2xl font-extrabold">Privacy pledge</h2>
          <ul className="mt-2 list-disc ps-5 text-ink-2">
            <li>No ads, no analytics, no trackers, no social pixels. Fonts are served from this site.</li>
            <li>Your progress is stored only in your own browser.</li>
            <li>Advanced experiments can send an anonymous prediction vote: just the lesson and the option picked. No name, account, cookie or IP address is stored with it.</li>
            <li>Shared challenge links store only slider values and an optional 140-character note.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-extrabold">How we keep the science right</h2>
          <ul className="mt-2 list-disc ps-5 text-ink-2">
            <li>Every animation is computed from physics formulas, and each formula is tested in code against exact answers (for example, the pendulum&apos;s period and conservation of momentum).</li>
            <li>Each lesson cites at least two reliable sources and lists its simplifications.</li>
            <li>Lessons are written in short sentences and define each new word. Tests check sentence length and that no symbols appear before a lesson explains its rule.</li>
            <li>
              Review status is shown on every lesson. <StatusPill status="built" /> means the physics is tested and every step has been reviewed on a test build.{" "}
              <StatusPill status="verified" /> means every step was also checked on a deployed copy of the site, on a computer and on a phone.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-extrabold">Sources</h2>
          <ul className="mt-4 flex flex-col gap-4">
            {TOURS.map((t) => (
              <li key={t.id} className="rounded-xl border border-line bg-surface p-4">
                <h3 className="font-semibold">
                  <Link href={`/learn/${t.slug}`} className="underline-offset-2 hover:underline">
                    {t.title}
                  </Link>
                </h3>
                <ul className="mt-2 list-disc ps-5 text-sm">
                  {t.sources.map((s) => (
                    <li key={s.url}>
                      <a className="underline" href={s.url} rel="noopener noreferrer">
                        {s.title}
                      </a>{" "}
                      ({s.usedFor})
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <h3 className="mt-6 font-display text-xl font-extrabold">Advanced experiments</h3>
          <ul className="mt-3 flex flex-col gap-4">
            {LESSONS.map((l) => (
              <li key={l.id} className="rounded-xl border border-line bg-surface p-4">
                <h4 className="font-semibold">{l.title}</h4>
                <ul className="mt-2 list-disc ps-5 text-sm">
                  {l.sources.map((s) => (
                    <li key={s.url}>
                      <a className="underline" href={s.url} rel="noopener noreferrer">
                        {s.title}
                      </a>{" "}
                      ({s.usedFor})
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-extrabold">Built on AWS Amplify</h2>
          <p className="mt-2 text-ink-2">
            Every page is prerendered and served from Amplify&apos;s CDN, so a lesson costs no server compute. The Amplify backend (PostgreSQL, Better Auth sign-in, and a PostgREST
            Data API with row-level security) stores anonymous prediction votes and short share links for the advanced experiments. Amplify Gen 3 has no WebSockets, so class
            results refresh by polling every 20 seconds.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-extrabold">Open source</h2>
          <p className="mt-2 text-ink-2">
            The code is Apache-2.0 at <a className="underline" href="https://github.com/muhmdusman/aws-amplify-hackathon">github.com/muhmdusman/aws-amplify-hackathon</a>. A new
            lesson is mostly one data file; see CONTRIBUTING.md.
          </p>
        </section>
      </article>
    </main>
  );
}
