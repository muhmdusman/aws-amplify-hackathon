/**
 * A tour's words in another language. Everything is optional except the
 * title and blurb: a missing field falls back to English. Lists must have
 * the same length as in English (tests check), because they line up item by
 * item with the beats, cards and controls of the English tour.
 */
export interface StepText {
  title?: string;
  alt?: string;
  beats?: string[];
  terms?: { word: string; meaning: string }[];
  example?: string;
  misconception?: { wrong: string; right: string };
  /** latex: the same formula with translated subscripts; keep every \\sym{key}{...} so symbols still light up. */
  law?: { words?: string; spoken?: string; note?: string; latex?: string; symbols?: { name: string; unit?: string; meaning: string }[] };
  examples?: { title: string; text: string }[];
  /** By control id: its label, and for choices, the option labels in order. */
  controls?: Record<string, { label?: string; options?: string[] }>;
  suggestion?: string;
  goals?: string[];
  takeaways?: string[];
  quiz?: { question?: string; options?: string[]; why?: string };
}

export interface TourText {
  title: string;
  blurb: string;
  simplifications?: string[];
  /** By step id. */
  steps: Record<string, StepText>;
}
