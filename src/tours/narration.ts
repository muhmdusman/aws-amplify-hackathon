/**
 * What "Read aloud" says after a step's sentences: what the picture shows and
 * what the step's cards mean (new words, the mix-up, the rule and each of its
 * symbols, examples, the challenges, the takeaways and the quick check), in
 * the order they appear on screen. Pure, so it is tested like content.
 */
import type { TourStep } from "./schema";

export interface NarrationPhrases {
  /** "In the picture: {text}" */
  picture: string;
  /** "New word: {word}. {meaning}" */
  term: string;
  /** "For example: {text}" */
  example: string;
  /** "A common mix-up: {wrong}" */
  wrong: string;
  /** "In fact: {right}" */
  right: string;
  /** "In symbols: {spoken}" */
  symbols: string;
  /** "{name}, in {unit}. {meaning}" */
  symbol: string;
  /** "{name}. {meaning}" (a symbol without a unit) */
  symbolNoUnit: string;
  /** "Try this: {text}" */
  suggestion: string;
  /** "Challenge: {text}" */
  goal: string;
  /** "{n}. {text}" */
  takeaway: string;
  /** "Quick check: {question}" */
  quiz: string;
  /** "Is it {options}?" */
  quizOptions: string;
  /** " or " */
  or: string;
}

export const EN_PHRASES: NarrationPhrases = {
  picture: "In the picture: {text}",
  term: "New word: {word}. {meaning}",
  example: "For example: {text}",
  wrong: "A common mix-up: {wrong}",
  right: "In fact: {right}",
  symbols: "In symbols: {spoken}",
  symbol: "{name}, in {unit}. {meaning}",
  symbolNoUnit: "{name}. {meaning}",
  suggestion: "Try this: {text}",
  goal: "Challenge: {text}",
  takeaway: "{n}. {text}",
  quiz: "Quick check: {question}",
  quizOptions: "Is it {options}?",
  or: " or ",
};

/** Which card a spoken line belongs to, so the player can mark it while it is read. */
export type Part = "picture" | "example" | "mixup" | "law" | "try" | "quiz" | `term-${number}` | `symbol-${number}` | `ex-${number}` | `goal-${number}` | `take-${number}`;

export interface Line {
  text: string;
  part: Part;
}

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
/** "newtons (N)" is said "newtons": the symbol in brackets is for reading, not for speaking. */
export const spokenUnit = (unit: string) => unit.replace(/\s*\([^)]*\)\s*/g, " ").trim();
const end = (s: string) => (/[.!?…؟۔]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

export function explainLines(step: TourStep, p: NarrationPhrases = EN_PHRASES): Line[] {
  const out: Line[] = [];
  const add = (part: Part, text: string) => out.push({ part, text: end(text) });
  add("picture", fill(p.picture, { text: step.alt }));
  step.terms.forEach((t, i) => add(`term-${i}`, fill(p.term, { word: t.word, meaning: t.meaning })));
  if (step.example) add("example", fill(p.example, { text: step.example }));
  if (step.misconception) {
    add("mixup", fill(p.wrong, { wrong: step.misconception.wrong }));
    add("mixup", fill(p.right, { right: step.misconception.right }));
  }
  if (step.law) {
    add("law", step.law.words);
    add("law", fill(p.symbols, { spoken: step.law.spoken }));
    step.law.symbols.forEach((s, i) => {
      const unit = spokenUnit(s.unit);
      add(`symbol-${i}`, unit ? fill(p.symbol, { name: s.name, unit, meaning: s.meaning }) : fill(p.symbolNoUnit, { name: s.name, meaning: s.meaning }));
    });
    if (step.law.note) add("law", step.law.note);
  }
  step.examples?.forEach((e, i) => add(`ex-${i}`, `${end(e.title)} ${e.text}`));
  if (step.suggestion) add("try", fill(p.suggestion, { text: step.suggestion }));
  step.goals?.forEach((g, i) => add(`goal-${i}`, fill(p.goal, { text: g.text })));
  step.takeaways?.forEach((k, i) => add(`take-${i}`, fill(p.takeaway, { n: i + 1, text: k })));
  if (step.quiz) {
    add("quiz", fill(p.quiz, { question: step.quiz.question }));
    const opts = step.quiz.options.map((o) => o.text);
    const list = opts.length > 1 ? `${opts.slice(0, -1).join(", ")}${p.or}${opts[opts.length - 1]}` : opts[0];
    add("quiz", fill(p.quizOptions, { options: list }));
  }
  return out;
}
