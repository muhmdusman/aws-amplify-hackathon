import Link from "next/link";
import { HeroLab } from "@/components/home/HeroLab";
import { getLesson, LESSONS } from "@/lessons/registry";
import coverage from "@content/coverage.json";

const TOUR = [
  { n: 1, slug: "limits-dt", title: "Watch a limit happen", body: "Shrink Δt and a broken orbit snaps onto the exact circle." },
  { n: 2, slug: "projectile-motion", title: "Beat air drag", body: "Land on a pad 30 m away using only angle and speed." },
  { n: 3, slug: "break-it-sandbox", title: "Debug a cheating pendulum", body: "Find the bugs that give it free energy, then share a broken one." },
];

export default function Home() {
  const hero = getLesson("limits-dt")!;
  const built = LESSONS.filter((l) => l.status !== "planned").length;
  const verified = LESSONS.filter((l) => l.status === "verified").length;
  const roadmap = coverage.concepts.filter((c) => c.status === "roadmap" || c.status === "planned").length;

  return (
    <main id="main" className="paper">
      <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-12 pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:pt-14">
        <div className="flex flex-col gap-5">
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Don&apos;t memorize it. See it, break it, predict it.
          </h1>
          <p className="max-w-xl text-lg text-ink-2">
            Free 3D experiments for Grades 8–12 maths and science. Every formula is a controller: drag a symbol and the
            experiment changes in front of you. No sign-up, no ads, no trackers.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/explore" className="inline-flex min-h-12 items-center rounded-xl bg-accent px-6 text-lg font-semibold text-accent-ink">
              Start learning
            </Link>
            <a href="#tour" className="inline-flex min-h-12 items-center rounded-xl border-2 border-ink px-6 text-lg font-semibold">
              Judge quick-tour
            </a>
          </div>
          <p className="text-sm text-ink-2" data-testid="honest-count">
            {built} interactive lessons live · {verified} fully verified · {roadmap} more mapped to the curriculum roadmap
          </p>
        </div>
        <HeroLab lesson={hero} />
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 md:grid-cols-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold">The problem</h2>
            <p className="mt-2 text-ink-2">
              Millions of students in Pakistan&apos;s Grades 8–12 learn force diagrams, waves and derivatives as lines of ink to
              memorize for a board exam. Most schools have no lab, and a formula on paper can&apos;t be poked.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-extrabold">What Nodal does</h2>
            <p className="mt-2 text-ink-2">
              Each lesson is one experiment in six steps: a hook, a prediction you commit to, hands-on play, the live equation,
              a challenge, and a check that explains the exact mistake behind each wrong answer.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-extrabold">Honest by design</h2>
            <p className="mt-2 text-ink-2">
              Every lesson cites the National Curriculum of Pakistan SLO it teaches and two or more sources for its formulas, and
              shows its simplifications on screen. Physics code is tested against exact answers.
            </p>
          </div>
        </div>
      </section>

      <section id="tour" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12">
        <h2 className="font-display text-3xl font-extrabold">Judge quick-tour: three moments, three clicks</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {TOUR.map((s) => (
            <li key={s.slug}>
              <Link
                href={`/lesson/${s.slug}`}
                className="flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-5 hover:border-accent"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-grab font-display font-extrabold text-grab-ink" dir="ltr">
                  {s.n}
                </span>
                <span className="font-display text-xl font-extrabold">{s.title}</span>
                <span className="text-ink-2">{s.body}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-ink-2">
          <p>Nodal is free and open source (Apache-2.0). Built on AWS Amplify.</p>
          <p>
            <Link href="/about" className="underline">
              Privacy pledge, sources and architecture
            </Link>
          </p>
        </div>
      </footer>
    </main>
  );
}
