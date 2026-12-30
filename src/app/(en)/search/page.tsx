import type { Metadata } from "next";
import { SearchBox } from "@/components/catalog/SearchBox";
import { CATALOG, ROADMAP } from "@/lessons/catalog";

export const metadata: Metadata = { title: "Search", description: "Search lessons, ideas and words." };

export default function SearchPage() {
  const items = [
    ...CATALOG.map((c) => ({
      id: c.id,
      href: c.href,
      title: c.title,
      grade: c.grades.length > 1 ? `${c.grades[0]}–${c.grades.at(-1)}` : c.grades[0],
      subject: c.subject,
      live: true,
      text: [c.blurb, c.unitTitle, ...c.keywords, ...c.grades.map((g) => `grade ${g}`)].join(" "),
    })),
    ...ROADMAP.map((c) => ({ id: c.id, href: "/learn#coming-next", title: c.title, grade: c.grades.join("–"), subject: c.subject, live: false, text: [c.unit, ...c.grades.map((g) => `grade ${g}`)].join(" ") })),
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
