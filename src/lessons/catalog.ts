/**
 * One catalogue for the index, search, dashboard and landing page:
 * guided tours (units 1-5) and the original advanced experiments.
 */
import { TOURS } from "@content/tours";
import coverage from "@content/coverage.json";
import { UNITS } from "@/tours/schema";
import { LESSONS } from "./registry";

export interface CatalogItem {
  id: string;
  href: string;
  title: string;
  blurb: string;
  unit: string;
  unitTitle: string;
  unitN: number;
  grades: string[];
  subject: string;
  durationMin: number;
  status: "built" | "verified";
  art: string;
  kind: "tour" | "experiment";
  /** Words that help search find the lesson. */
  keywords: string[];
}

export const ADVANCED_UNIT = { id: "advanced", n: 6, title: "Advanced experiments" };

export const CATALOG: CatalogItem[] = [
  ...TOURS.map((t) => {
    const u = UNITS.find((x) => x.id === t.unit)!;
    return {
      id: t.id,
      href: `/learn/${t.slug}`,
      title: t.title,
      blurb: t.blurb,
      unit: u.id,
      unitTitle: u.title,
      unitN: u.n,
      grades: t.grades,
      subject: t.subject,
      durationMin: t.durationMin,
      status: t.status,
      art: t.illustration,
      kind: "tour" as const,
      keywords: [...t.steps.map((s) => s.title), ...t.steps.flatMap((s) => s.terms.map((x) => x.word)), ...(t.steps.find((s) => s.law)?.law?.symbols.map((s) => s.name) ?? [])],
    };
  }),
  ...LESSONS.map((l) => ({
    id: l.id,
    href: `/lesson/${l.slug}`,
    title: l.title,
    blurb: l.summary,
    unit: ADVANCED_UNIT.id,
    unitTitle: ADVANCED_UNIT.title,
    unitN: ADVANCED_UNIT.n,
    grades: [l.gradeBand],
    subject: l.subject,
    durationMin: l.durationMin,
    status: l.status === "verified" ? ("verified" as const) : ("built" as const),
    art: "advanced",
    kind: "experiment" as const,
    keywords: l.concepts,
  })),
];

export const UNIT_LIST = [...UNITS.map((u) => ({ id: u.id, n: u.n, title: u.title })), ADVANCED_UNIT];

/** "Start here" path through the first units. */
export const START_PATH = ["what-is-a-force", "newtons-first-law", "newtons-second-law", "simple-pendulum", "momentum-and-collisions"];

export const ROADMAP = coverage.concepts.filter((c) => c.status === "planned" || c.status === "roadmap");
