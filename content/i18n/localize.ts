/** Puts a tour's translated words over the English tour; anything not translated stays English. */
import type { Tour } from "@/tours/schema";
import type { TourText } from "./types";

const pick = <T,>(a: T[] | undefined, i: number, fallback: T): T => (a && a[i] !== undefined ? a[i] : fallback);

export function localizeTour(tour: Tour, text: TourText | undefined): Tour {
  if (!text) return tour;
  return {
    ...tour,
    title: text.title || tour.title,
    blurb: text.blurb || tour.blurb,
    simplifications: tour.simplifications.map((s, i) => pick(text.simplifications, i, s)),
    steps: tour.steps.map((step) => {
      const t = text.steps[step.id];
      if (!t) return step;
      return {
        ...step,
        title: t.title ?? step.title,
        alt: t.alt ?? step.alt,
        beats: step.beats.map((b, i) => ({ ...b, text: pick(t.beats, i, b.text) })),
        terms: step.terms.map((term, i) => pick(t.terms, i, term)),
        example: t.example ?? step.example,
        misconception: step.misconception && t.misconception ? t.misconception : step.misconception,
        law: step.law && {
          ...step.law,
          words: t.law?.words ?? step.law.words,
          spoken: t.law?.spoken ?? step.law.spoken,
          note: t.law?.note ?? step.law.note,
          latex: t.law?.latex ?? step.law.latex,
          symbols: step.law.symbols.map((s, i) => {
            const x = t.law?.symbols?.[i];
            return x ? { ...s, name: x.name, unit: x.unit ?? s.unit, meaning: x.meaning } : s;
          }),
        },
        examples: step.examples?.map((e, i) => pick(t.examples, i, e)),
        controls: step.controls?.map((c) => {
          const x = t.controls?.[c.id];
          if (!x) return c;
          if (c.kind === "choice") return { ...c, label: x.label ?? c.label, options: c.options.map((o, i) => ({ ...o, label: pick(x.options, i, o.label) })) };
          return { ...c, label: x.label ?? c.label };
        }),
        suggestion: t.suggestion ?? step.suggestion,
        goals: step.goals?.map((g, i) => ({ ...g, text: pick(t.goals, i, g.text) })),
        takeaways: step.takeaways?.map((k, i) => pick(t.takeaways, i, k)),
        quiz: step.quiz && {
          ...step.quiz,
          question: t.quiz?.question ?? step.quiz.question,
          options: step.quiz.options.map((o, i) => ({ ...o, text: pick(t.quiz?.options, i, o.text) })),
          why: t.quiz?.why ?? step.quiz.why,
        },
      };
    }),
  };
}
