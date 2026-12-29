import type { Metadata } from "next";
import { SearchBox } from "@/components/catalog/SearchBox";
import { LESSONS } from "@/lessons/registry";
import coverage from "@content/coverage.json";

export const metadata: Metadata = { title: "Search", description: "Search concepts, formulas, classes and curriculum codes." };

export default function SearchPage() {
  const items = [
    ...LESSONS.map((l) => ({
      id: l.id, href: `/lesson/${l.slug}`, title: l.title, grade: l.gradeBand, subject: l.subject, live: true,
      text: [l.summary, ...l.concepts, ...l.curriculumRefs.map((r) => `${r.slo} ${r.chapter}`), l.equation.spoken].join(" "),
    })),
    ...coverage.concepts.filter((c) => !c.lessonId).map((c) => ({
      id: c.id, href: "/map", title: c.title, grade: c.grade, subject: c.subject, live: false, text: c.slo,
    })),
  ];
  return (
    <main id="main" className="paper min-h-[calc(100dvh-3.5rem)]">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-4xl font-extrabold">Search</h1>
        <SearchBox items={items} />
      </div>
    </main>
  );
}
