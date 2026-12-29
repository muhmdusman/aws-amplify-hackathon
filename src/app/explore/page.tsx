import type { Metadata } from "next";
import { ExploreGrid } from "@/components/catalog/ExploreGrid";
import { LESSONS } from "@/lessons/registry";
import coverage from "@content/coverage.json";

export const metadata: Metadata = { title: "Explore lessons", description: "Browse Nodal's 3D lessons by class and subject." };

export default function ExplorePage() {
  const lessons = LESSONS.map((l) => ({
    slug: l.slug, title: l.title, summary: l.summary, grade: l.gradeBand, subject: l.subject,
    difficulty: l.difficulty, durationMin: l.durationMin, status: l.status,
  }));
  const upcoming = coverage.concepts.filter((c) => c.status === "planned" && c.wave === 1);
  return (
    <main id="main" className="paper min-h-[calc(100dvh-3.5rem)]">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="font-display text-4xl font-extrabold">Explore</h1>
        <p className="mt-1 text-ink-2">Pick a class and subject. Every lesson works without signing in.</p>
        <ExploreGrid lessons={lessons} />
        <section className="mt-12">
          <h2 className="font-display text-2xl font-extrabold">Being built next</h2>
          <p className="text-sm text-ink-2">Not playable yet. Listed so you know exactly what exists today.</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {upcoming.map((c) => (
              <li key={c.id} className="rounded-full border border-dashed border-line px-3 py-1 text-sm text-ink-2">
                {c.title} · Grade {c.grade}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
