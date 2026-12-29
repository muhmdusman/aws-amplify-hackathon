import type { Metadata } from "next";
import { LESSONS } from "@/lessons/registry";

export const metadata: Metadata = { title: "About", description: "Mission, privacy pledge, scientific sources and architecture." };

export default function AboutPage() {
  return (
    <main id="main" className="paper min-h-[calc(100dvh-3.5rem)]">
      <article className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10">
        <header>
          <h1 className="font-display text-4xl font-extrabold">About Nodal</h1>
          <p className="mt-2 text-lg text-ink-2">
            A free lab for students who have never had one. Built for Grades 8–12 in Pakistan&apos;s National Curriculum, open to everyone.
          </p>
        </header>

        <section>
          <h2 className="font-display text-2xl font-extrabold">Privacy pledge</h2>
          <ul className="mt-2 list-disc ps-5 text-ink-2">
            <li>No ads, no analytics, no trackers, no social pixels. Fonts are served from this site.</li>
            <li>Guests store progress only in their own browser.</li>
            <li>A prediction vote sends just the lesson and the option you picked. No name, account, cookie or IP is stored with it.</li>
            <li>Shared challenge links store only slider values and an optional 140-character note.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-extrabold">How we keep the science honest</h2>
          <p className="mt-2 text-ink-2">
            The physics and maths run in plain TypeScript kernels that are tested against exact answers (range = v²sin2θ/g, pendulum period
            2π√(L/g), disk volumes, convergence rates). Every lesson lists its simplifications on screen and cites at least two sources.
          </p>
          <ul className="mt-4 flex flex-col gap-4">
            {LESSONS.map((l) => (
              <li key={l.id} className="rounded-xl border border-line bg-surface p-4">
                <h3 className="font-semibold">{l.title}</h3>
                <p className="mt-1 text-sm text-ink-2" dir="ltr">{l.curriculumRefs.map((r) => r.slo.split(":")[0]).join(", ")}</p>
                <ul className="mt-2 list-disc ps-5 text-sm">
                  {l.sources.map((s) => (
                    <li key={s.url}><a className="underline" href={s.url} rel="noopener noreferrer">{s.title}</a> ({s.usedFor})</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-extrabold">Built on AWS Amplify</h2>
          <p className="mt-2 text-ink-2">
            Every page is prerendered and served from Amplify&apos;s CDN, so a lesson costs no server compute. The Amplify backend
            (PostgreSQL, Better Auth sign-in, and a PostgREST Data API with row-level security) stores anonymous prediction votes and
            shared challenge links. Amplify Gen 3 has no WebSockets, so class results refresh by polling every 20 seconds.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-extrabold">Open source</h2>
          <p className="mt-2 text-ink-2">
            Code is Apache-2.0 at <a className="underline" href="https://github.com/muhmdusman/aws-amplify-hackathon">github.com/muhmdusman/aws-amplify-hackathon</a>.
            Teachers can add lessons by writing one data file; see CONTRIBUTING.md.
          </p>
        </section>
      </article>
    </main>
  );
}
