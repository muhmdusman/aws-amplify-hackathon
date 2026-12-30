import Link from "next/link";
import { CradleHero } from "@/components/home/CradleHero";
import { LessonArt } from "@/components/catalog/LessonArt";
import { StatusPill } from "@/components/catalog/LearnIndex";
import { CATALOG } from "@/lessons/catalog";

const PATH = [
  { title: "Forces", href: "/learn/what-is-a-force", art: "forces", note: "Pushes, pulls and the forces around you" },
  { title: "Newton's laws", href: "/learn/newtons-first-law", art: "carts", note: "Why things start, stop and speed up" },
  { title: "Pendulum", href: "/learn/simple-pendulum", art: "pendulum", note: "What sets the time of a swing" },
  { title: "Momentum", href: "/learn/momentum-and-collisions", art: "collision", note: "What happens when things collide" },
];

function Picture({ kind }: { kind: "watch" | "understand" | "try" }) {
  if (kind === "watch")
    return (
      <svg viewBox="0 0 160 90" className="h-24 w-full" aria-hidden="true">
        <rect x="8" y="8" width="144" height="74" rx="10" fill="var(--bg)" stroke="var(--line)" />
        <line x1="50" y1="20" x2="110" y2="20" stroke="var(--ink-2)" strokeWidth="3" />
        <g className="art-swing" style={{ transformOrigin: "80px 20px" }}>
          <line x1="80" y1="20" x2="80" y2="58" stroke="var(--rope)" strokeWidth="2" />
          <circle cx="80" cy="62" r="7" fill="var(--obj-a)" />
        </g>
        <polygon points="70,72 70,80 77,76" fill="var(--accent)" />
        <rect x="82" y="73" width="40" height="5" rx="2.5" fill="var(--line)" />
        <rect x="82" y="73" width="18" height="5" rx="2.5" fill="var(--accent)" />
      </svg>
    );
  if (kind === "understand")
    return (
      <svg viewBox="0 0 160 90" className="h-24 w-full" aria-hidden="true">
        <rect x="8" y="8" width="144" height="74" rx="10" fill="var(--bg)" stroke="var(--line)" />
        <rect x="20" y="20" width="76" height="8" rx="4" fill="var(--grab)" />
        <rect x="20" y="34" width="100" height="6" rx="3" fill="var(--line)" />
        <rect x="20" y="46" width="88" height="6" rx="3" fill="var(--line)" />
        <rect x="20" y="58" width="60" height="16" rx="5" fill="var(--surface-2)" />
        <text x="28" y="70" fontSize="11" fontWeight="700" fill="var(--ink)">F = m a</text>
        <line x1="112" y1="66" x2="140" y2="66" stroke="var(--vector-force)" strokeWidth="4" strokeLinecap="round" />
        <polygon points="146,66 138,61 138,71" fill="var(--vector-force)" />
      </svg>
    );
  return (
    <svg viewBox="0 0 160 90" className="h-24 w-full" aria-hidden="true">
      <rect x="8" y="8" width="144" height="74" rx="10" fill="var(--bg)" stroke="var(--line)" />
      <line x1="22" y1="30" x2="138" y2="30" stroke="var(--line)" strokeWidth="5" strokeLinecap="round" />
      <line x1="22" y1="30" x2="90" y2="30" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="90" cy="30" r="8" fill="var(--grab)" stroke="var(--grab-ink)" strokeWidth="1.5" />
      <rect x="22" y="48" width="56" height="22" rx="6" fill="var(--surface-2)" />
      <text x="30" y="63" fontSize="11" fontWeight="700" fill="var(--ink)">2.55 s</text>
      <rect x="86" y="48" width="52" height="22" rx="6" fill="var(--surface-2)" />
      <text x="94" y="63" fontSize="11" fontWeight="700" fill="var(--ink)">1.6 m</text>
    </svg>
  );
}

export default function Home() {
  const tours = CATALOG.filter((c) => c.kind === "tour");
  return (
    <main id="main">
      <section className="paper border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 lg:grid-cols-2 lg:py-16">
          <div className="flex flex-col gap-5">
            <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">Understand science by watching it work</h1>
            <p className="max-w-xl text-lg text-ink-2">Short guided lessons that explain an idea step by step while you watch it happen. Then you change it yourself.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/learn/newtons-first-law" className="inline-flex min-h-14 items-center rounded-2xl bg-accent px-7 text-lg font-bold text-accent-ink shadow-lab hover:opacity-90">
                Start with Newton&apos;s laws
              </Link>
              <Link href="/learn" className="font-semibold text-accent underline underline-offset-4">
                See all lessons
              </Link>
            </div>
          </div>
          <div className="h-[340px] overflow-hidden rounded-3xl border border-line bg-surface shadow-lab sm:h-[420px]">
            <CradleHero />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12" aria-labelledby="path">
        <h2 id="path" className="font-display text-3xl font-extrabold">
          A path through physics
        </h2>
        <ol className="relative mt-6 grid gap-4 md:grid-cols-4">
          <span aria-hidden="true" className="absolute inset-x-8 top-14 hidden h-0.5 bg-line md:block" />
          {PATH.map((p, i) => (
            <li key={p.title} className="relative">
              <Link href={p.href} className="flex h-full flex-col items-center gap-2 rounded-2xl border border-line bg-surface p-4 text-center hover:border-accent">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-grab text-sm font-extrabold text-grab-ink" dir="ltr">
                  {i + 1}
                </span>
                <LessonArt name={p.art} className="h-16 w-full max-w-[180px]" />
                <span className="font-display text-xl font-extrabold">{p.title}</span>
                <span className="text-sm text-ink-2">{p.note}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-surface" aria-labelledby="how">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h2 id="how" className="font-display text-3xl font-extrabold">
            How a guided tour works
          </h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            {(
              [
                { k: "watch", t: "Watch", d: "Each step says one thing, and the scene shows it at the same moment. Pause, replay or slow it down." },
                { k: "understand", t: "Understand", d: "Words first, then the rule. Every symbol is explained and lights up in the scene." },
                { k: "try", t: "Try", d: "Move the sliders and see the result straight away. Then a short recap." },
              ] as const
            ).map((s, i) => (
              <li key={s.k} className="flex flex-col gap-2">
                <Picture kind={s.k} />
                <h3 className="font-display text-xl font-extrabold">
                  <span className="me-2 text-ink-2" dir="ltr">{i + 1}.</span>
                  {s.t}
                </h3>
                <p className="text-ink-2">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12" aria-labelledby="lessons">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="lessons" className="font-display text-3xl font-extrabold">
            Lessons
          </h2>
          <Link href="/learn" className="font-semibold text-accent underline underline-offset-4">
            All lessons and filters
          </Link>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {tours.map((l, i) => (
            <li key={l.id}>
              <Link href={l.href} className="flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-3 hover:border-accent">
                <LessonArt name={l.art} className="h-16 w-full" />
                <span className="font-display font-extrabold leading-tight">
                  <span className="me-1 text-ink-2" dir="ltr">{i + 1}.</span>
                  {l.title}
                </span>
                <span className="mt-auto">
                  <StatusPill status={l.status} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line bg-surface" aria-labelledby="why">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 md:grid-cols-[1fr_2fr]">
          <h2 id="why" className="font-display text-3xl font-extrabold">
            Why we built this
          </h2>
          <div className="flex flex-col gap-3 text-lg text-ink-2">
            <p>Many students meet forces and motion as words and formulas to memorise, often without a lab to try anything. The ideas never get a chance to make sense.</p>
            <p>Nodal shows each idea happening, explains it in plain words, and then hands over the controls. It is free, has no ads or trackers, and works without an account.</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-ink-2">
          <p>Nodal is free and open source (Apache-2.0). Built on AWS Amplify.</p>
          <Link href="/about" className="underline">
            How we check the science, privacy, and sources
          </Link>
        </div>
      </footer>
    </main>
  );
}
