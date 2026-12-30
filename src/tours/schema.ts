/**
 * Guided-tour schema. Lessons are data: steps made of beats (one sentence,
 * one visual change), a camera view, and a cue for the scene's frame
 * function. Validated in tests and at import.
 */
import { z } from "@/lib/zod";

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
const v3 = z.tuple([z.number(), z.number(), z.number()]);
/** Scene parameter names, e.g. "F", "mu", "v0". */
const paramId = z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/);

export const viewSchema = z.object({
  target: v3,
  radius: z.number().positive(),
  yaw: z.number().min(-180).max(180).optional(),
  pitch: z.number().min(-10).max(89).optional(),
  /** Fit the camera to everything in the scene (used when controls change its size). */
  auto: z.boolean().optional(),
  w: z.number().positive().optional(),
  h: z.number().positive().optional(),
  depth: z.number().nonnegative().optional(),
});

export const beatSchema = z.object({
  text: z.string().min(3).max(260),
  /** Seconds from the start of the step when this beat becomes current. */
  at: z.number().min(0).optional(),
  show: z.array(z.string()).optional(),
  highlight: z.array(z.string()).optional(),
  view: viewSchema.optional(),
});

export const SECTIONS = ["what", "see", "how", "law", "where", "try", "recap"] as const;
export type Section = (typeof SECTIONS)[number];

const rangeControl = z.object({
  kind: z.literal("range"),
  id: paramId,
  label: z.string().min(2).max(40),
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  unit: z.string().max(8),
  decimals: z.number().int().min(0).max(3).default(1),
});
const choiceControl = z.object({
  kind: z.literal("choice"),
  id: paramId,
  label: z.string().min(2).max(40),
  options: z.array(z.object({ value: z.number(), label: z.string().min(1).max(24) })).min(2).max(4),
});
export const tourControlSchema = z.discriminatedUnion("kind", [rangeControl, choiceControl]);
export type TourControl = z.infer<typeof tourControlSchema>;

export const stepSchema = z.object({
  id,
  section: z.enum(SECTIONS),
  title: z.string().min(3).max(60),
  beats: z.array(beatSchema).min(1).max(6),
  cue: z.string().min(1),
  params: z.record(z.string(), z.number()).optional(),
  view: viewSchema,
  /** "diagram" draws the step as a flat 2D diagram (free-body diagrams, graphs). */
  stage: z.enum(["3d", "diagram"]).default("3d"),
  /** Scene seconds per real second for this step (slow motion for fast events). */
  timeScale: z.number().min(0.1).max(2).default(1),
  show: z.array(z.string()).default([]),
  highlight: z.array(z.string()).optional(),
  readouts: z.array(z.string()).default([]),
  /** Short description of what the scene shows, for screen readers. */
  alt: z.string().min(10).max(220),
  terms: z.array(z.object({ word: z.string().min(2), meaning: z.string().min(5).max(160) })).default([]),
  example: z.string().max(240).optional(),
  misconception: z.object({ wrong: z.string().min(5).max(160), right: z.string().min(10).max(260) }).optional(),
  law: z
    .object({
      words: z.string().min(10).max(220),
      latex: z.string().min(1),
      spoken: z.string().min(5).max(200),
      symbols: z
        .array(z.object({ tex: z.string().min(1), name: z.string().min(2).max(40), unit: z.string().max(40), meaning: z.string().min(3).max(160), highlight: z.array(z.string()).default([]) }))
        .min(1)
        .max(6),
      note: z.string().max(220).optional(),
    })
    .optional(),
  examples: z.array(z.object({ title: z.string().min(3).max(50), text: z.string().min(10).max(240) })).optional(),
  controls: z.array(tourControlSchema).max(3).optional(),
  suggestion: z.string().max(120).optional(),
  /**
   * Challenges on the "try" step: met when a live readout is inside [min, max].
   * Tests check that the starting settings don't meet them and that some
   * setting of the step's controls does.
   */
  goals: z
    .array(z.object({ text: z.string().min(5).max(90), readout: z.string(), min: z.number().optional(), max: z.number().optional() }).refine((g) => g.min !== undefined || g.max !== undefined, "a goal needs min or max"))
    .max(3)
    .optional(),
  takeaways: z.array(z.string().min(5).max(160)).optional(),
  quiz: z
    .object({
      question: z.string().min(5).max(200),
      options: z.array(z.object({ id, text: z.string().min(1).max(120) })).min(2).max(4),
      correctId: id,
      why: z.string().min(10).max(240),
    })
    .optional(),
});
export type TourStep = z.infer<typeof stepSchema>;

export const UNITS = [
  { id: "describing", n: 1, title: "Describing motion" },
  { id: "forces", n: 2, title: "Forces" },
  { id: "newton", n: 3, title: "Newton's laws" },
  { id: "everyday", n: 4, title: "Forces in everyday life" },
  { id: "oscillations", n: 5, title: "Oscillations" },
  { id: "motion", n: 6, title: "Momentum and circular motion" },
  { id: "maths", n: 7, title: "Maths in real life" },
] as const;
export type UnitId = (typeof UNITS)[number]["id"];

export const tourSchema = z
  .object({
    id,
    slug: id,
    order: z.number().int().min(1),
    unit: z.enum(UNITS.map((u) => u.id) as [UnitId, ...UnitId[]]),
    title: z.string().min(3).max(60),
    blurb: z.string().min(10).max(160),
    grades: z.array(z.enum(["8", "9", "10", "11", "12"])).min(1),
    subject: z.enum(["physics", "maths"]),
    durationMin: z.number().int().min(3).max(20),
    status: z.enum(["built", "verified"]),
    scene: z.string(),
    illustration: z.string(),
    simplifications: z.array(z.string().min(3).max(60)).max(4),
    sources: z.array(z.object({ title: z.string().min(3), url: z.url(), usedFor: z.string().min(3) })).min(2),
    steps: z.array(stepSchema).min(9).max(18),
  })
  .superRefine((t, ctx) => {
    const issue = (message: string, path: (string | number)[] = []) => ctx.addIssue({ code: "custom", message, path });
    if (t.slug !== t.id) issue("slug must equal id");
    // Section order and counts.
    const order = t.steps.map((s) => SECTIONS.indexOf(s.section));
    for (let i = 1; i < order.length; i++) if (order[i] < order[i - 1]) issue(`step ${t.steps[i].id} is out of section order`, ["steps", i]);
    const count = (s: Section) => t.steps.filter((x) => x.section === s).length;
    if (count("what") !== 1) issue("exactly one 'what' step");
    if (count("see") !== 1) issue("exactly one 'see' step");
    if (count("how") < 3 || count("how") > 6) issue("3-6 'how' steps");
    if (count("law") < 1 || count("law") > 2) issue("1-2 'law' steps");
    if (count("where") !== 1) issue("exactly one 'where' step");
    if (count("try") !== 1) issue("exactly one 'try' step");
    if (count("recap") !== 1) issue("exactly one 'recap' step");
    if (!t.steps.some((s) => s.misconception)) issue("tackle at least one misconception");
    t.steps.forEach((s, i) => {
      const p = ["steps", i];
      if (s.section === "what" && !s.example) issue("'what' needs an everyday example", p);
      if (s.section === "where" && (!s.examples || s.examples.length < 2 || s.examples.length > 3)) issue("'where' needs 2-3 examples", p);
      if (s.section === "try" && (!s.controls || s.controls.length < 1 || !s.suggestion)) issue("'try' needs 1-3 controls and a suggestion", p);
      if (s.section === "recap" && s.takeaways?.length !== 3) issue("'recap' needs exactly 3 takeaways", p);
      if (s.section === "law" && i === t.steps.findIndex((x) => x.section === "law") && !s.law) issue("the first 'law' step needs a law", p);
      if (s.quiz && !s.quiz.options.some((o) => o.id === s.quiz!.correctId)) issue("quiz correctId must be an option", p);
      if (s.section !== "try" && s.controls?.length) issue("only the 'try' step has controls", p);
      if (s.section !== "try" && s.goals?.length) issue("only the 'try' step has challenges", p);
      const ats = beatTimes(s);
      for (let k = 1; k < ats.length; k++) if (ats[k] <= ats[k - 1]) issue("beat times must increase", p);
    });
  });

export type Tour = z.infer<typeof tourSchema>;
export type TourInput = z.input<typeof tourSchema>;

/** Default beat timing: one new sentence every 2.6 s unless `at` is given. */
export function beatTimes(step: Pick<TourStep, "beats">): number[] {
  return step.beats.map((b, i) => b.at ?? i * 2.6);
}
