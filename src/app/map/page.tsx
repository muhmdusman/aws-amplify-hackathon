import type { Metadata } from "next";
import { ConceptMap } from "@/components/catalog/ConceptMap";
import coverage from "@content/coverage.json";

export const metadata: Metadata = { title: "Concept map", description: "How Nodal's concepts connect across Grades 8–12." };

export default function MapPage() {
  return (
    <main id="main" className="paper min-h-[calc(100dvh-3.5rem)]">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="font-display text-4xl font-extrabold">Concept map</h1>
        <p className="mt-1 max-w-2xl text-ink-2">
          Columns are classes 8 to 12. Lines show which idea helps with which. Solid cards are playable now; dashed cards are planned or on the open roadmap.
        </p>
        <ConceptMap concepts={coverage.concepts} />
      </div>
    </main>
  );
}
