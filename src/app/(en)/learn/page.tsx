import type { Metadata } from "next";
import { LearnIndex } from "@/components/catalog/LearnIndex";
import { OfflineCard } from "@/components/catalog/OfflineCard";
import { TOURS } from "@content/tours";
import { CATALOG, ROADMAP, START_PATH, UNIT_LIST } from "@/lessons/catalog";

export const metadata: Metadata = {
  title: "All lessons",
  description: "Every Nodal lesson on one page: forces, Newton's laws, everyday forces, oscillations and motion, plus advanced experiments.",
};

export default function LearnPage() {
  return (
    <main id="main" className="paper min-h-[calc(100dvh-3.5rem)]">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="font-display text-4xl font-extrabold">All lessons</h1>
        <p className="mt-1 max-w-2xl text-lg text-ink-2">
          Each lesson is a short guided tour. It explains the idea, shows it happening, then lets you change it yourself. No sign-up needed.
        </p>
        <OfflineCard lessons={TOURS.length} />
        <LearnIndex
          items={CATALOG}
          units={UNIT_LIST}
          planned={ROADMAP.map((c) => ({ id: c.id, title: c.title, unit: c.unit, grades: c.grades }))}
          startPath={START_PATH}
        />
      </div>
    </main>
  );
}
