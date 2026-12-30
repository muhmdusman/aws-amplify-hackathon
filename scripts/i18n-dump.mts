/**
 * Prints a tour's words as a TourText skeleton, the starting point for a translation:
 *   npx tsx scripts/i18n-dump.mts <tour-id> > /tmp/<tour-id>.json
 * Then copy it to content/i18n/<lang>/tours/<tour-id>.ts and translate each string.
 */
import { TOURS } from "../content/tours";
const id = process.argv[2];
const t = TOURS.find((x) => x.id === id)!;
const out: Record<string, unknown> = { title: t.title, blurb: t.blurb, simplifications: t.simplifications, steps: {} as Record<string, unknown> };
for (const s of t.steps) {
  const o: Record<string, unknown> = { title: s.title, alt: s.alt, beats: s.beats.map((b) => b.text) };
  if (s.terms.length) o.terms = s.terms.map((x) => ({ word: x.word, meaning: x.meaning }));
  if (s.example) o.example = s.example;
  if (s.misconception) o.misconception = s.misconception;
  if (s.law) o.law = { words: s.law.words, spoken: s.law.spoken, note: s.law.note, symbols: s.law.symbols.map((x) => ({ name: x.name, unit: x.unit, meaning: x.meaning })) };
  if (s.examples) o.examples = s.examples;
  if (s.controls) o.controls = Object.fromEntries(s.controls.map((c) => [c.id, c.kind === "choice" ? { label: c.label, options: c.options.map((x) => x.label) } : { label: c.label }]));
  if (s.suggestion) o.suggestion = s.suggestion;
  if (s.goals) o.goals = s.goals.map((g) => g.text);
  if (s.takeaways) o.takeaways = s.takeaways;
  if (s.quiz) o.quiz = { question: s.quiz.question, options: s.quiz.options.map((x) => x.text), why: s.quiz.why };
  (out.steps as Record<string, unknown>)[s.id] = o;
}
console.log(JSON.stringify(out, null, 1));
