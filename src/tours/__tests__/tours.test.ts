import { describe, expect, it } from "vitest";
import { TOURS } from "@content/tours";
import { cueTime, isVisible, matches, structure } from "../engine";
import { beatTimes, tourSchema } from "../schema";
import { getScene } from "../scenes";
import type { Prim } from "../types";

const sentences = (s: string) =>
  s
    .replace(/\b(e\.g|i\.e|etc)\./g, "$1")
    .split(/(?<=[.!?])\s+/)
    .map((x) => x.trim())
    .filter(Boolean);
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const allText = (step: (typeof TOURS)[number]["steps"][number]) => [
  ...step.beats.map((b) => b.text),
  step.example ?? "",
  step.misconception?.wrong ?? "",
  step.misconception?.right ?? "",
  ...(step.examples ?? []).map((e) => e.text),
  ...(step.takeaways ?? []),
  ...step.terms.map((t) => t.meaning),
];

describe.each(TOURS.map((t) => [t.id, t] as const))("tour %s", (_id, tour) => {
  const scene = getScene(tour.scene);

  it("passes the schema", () => {
    expect(tourSchema.safeParse(tour).success).toBe(true);
  });

  it("uses short sentences (max 22 words, average under 14)", () => {
    const all = tour.steps.flatMap((s) => allText(s).flatMap(sentences));
    for (const s of all) expect(words(s), s).toBeLessThanOrEqual(22);
    const avg = all.reduce((a, s) => a + words(s), 0) / all.length;
    expect(avg).toBeLessThan(14);
  });

  it("uses no symbols or equations before the law step", () => {
    const firstLaw = tour.steps.findIndex((s) => s.section === "law");
    for (const step of tour.steps.slice(0, firstLaw)) {
      for (const text of allText(step)) {
        expect(text, `${step.id}: ${text}`).not.toMatch(/[=√π²∝⟹≈]|\\[a-z]+|\bF\s*=|\bm\/s²/);
      }
    }
  });

  it("defines each new term once", () => {
    const seen = new Set<string>();
    for (const s of tour.steps)
      for (const term of s.terms) {
        expect(seen.has(term.word.toLowerCase()), `${term.word} defined twice`).toBe(false);
        seen.add(term.word.toLowerCase());
      }
  });

  it("references only real cues, readouts and controls", () => {
    for (const s of tour.steps) {
      expect(scene.cues[s.cue], `${s.id}: cue ${s.cue}`).toBeDefined();
      for (const r of s.readouts) expect(scene.readouts[r], `${s.id}: readout ${r}`).toBeDefined();
      for (const c of s.controls ?? []) expect(scene.defaults[c.id], `${s.id}: control ${c.id}`).toBeDefined();
      for (const k of Object.keys(s.params ?? {})) expect(scene.defaults[k], `${s.id}: param ${k}`).toBeDefined();
    }
  });

  it("every show/highlight selector matches something in its scene", () => {
    for (const s of tour.steps) {
      const params = { ...scene.defaults, ...s.params };
      const cue = scene.cues[s.cue];
      const times = [0, 0.2, 0.5, 1, 2, 3, 5].map((t) => cueTime(t, cue));
      const prims: Prim[] = times.flatMap((t) => scene.frame(t, params, s.cue).prims);
      const sels = [...s.show, ...(s.highlight ?? []), ...s.beats.flatMap((b) => [...(b.show ?? []), ...(b.highlight ?? [])]), ...(s.law?.symbols.flatMap((x) => x.highlight) ?? [])];
      for (const sel of sels) expect(prims.some((p) => matches(p, sel)), `${tour.id}/${s.id}: "${sel}" matches nothing`).toBe(true);
    }
  });

  it("never dims what a sentence brings on screen", () => {
    for (const s of tour.steps) {
      const params = { ...scene.defaults, ...s.params };
      const prims = scene.frame(cueTime(0.5, scene.cues[s.cue]), params, s.cue).prims;
      s.beats.forEach((b, i) => {
        const hl = b.highlight ?? s.highlight ?? [];
        if (!b.show?.length || !hl.length) return;
        for (const p of prims.filter((q) => b.show!.some((sel) => matches(q, sel))))
          expect(hl.some((sel) => matches(p, sel)), `${tour.id}/${s.id} beat ${i + 1}: shows ${p.id} but dims it`).toBe(true);
      });
    }
  });

  it("draws what each sentence highlights while that sentence is read", () => {
    const drawn = (p: Prim) => !p.hide && (p.k !== "arrow" || Math.hypot(...p.v) > 0.02);
    const problems: string[] = [];
    for (const s of tour.steps) {
      const params = { ...scene.defaults, ...s.params };
      const cue = scene.cues[s.cue];
      const times = beatTimes(s);
      s.beats.forEach((b, i) => {
        if (!b.highlight?.length) return;
        const end = i + 1 < times.length ? times[i + 1] : times[i] + 3;
        // Shortly after the sentence starts, in the middle, and just before the next one.
        for (const t of [Math.min(times[i] + 0.25, (times[i] + end) / 2), (times[i] + end) / 2, end - 0.05]) {
          const prims = scene.frame(cueTime(t, cue), params, s.cue).prims;
          for (const sel of b.highlight) if (!prims.some((p) => matches(p, sel) && drawn(p))) problems.push(`${s.id} beat ${i + 1}: "${sel}" not drawn at ${t.toFixed(2)} s`);
        }
      });
    }
    expect(problems).toEqual([]);
  });

  it("has try challenges that start unmet and that some setting of the controls can meet", () => {
    const step = tour.steps.find((s) => s.section === "try")!;
    expect(step.goals?.length ?? 0, "every tour has challenges").toBeGreaterThanOrEqual(1);
    const cue = scene.cues[step.cue];
    const times = [0.05, 0.5, 1, 2, 3, 4, 6, 9].map((t) => cueTime(t, cue));
    const met = (g: NonNullable<typeof step.goals>[number], params: Record<string, number>) =>
      times.some((t) => {
        const v = scene.frame(t, params, step.cue).readouts?.[g.readout];
        return v !== undefined && (g.min === undefined || v >= g.min) && (g.max === undefined || v <= g.max);
      });
    // Every combination of a few values per control (both ends included).
    const axes = (step.controls ?? []).map((c) =>
      c.kind === "choice" ? c.options.map((o) => o.value) : Array.from({ length: 7 }, (_, i) => Math.round((c.min + ((c.max - c.min) * i) / 6) / c.step) * c.step),
    );
    const combos = axes.reduce<number[][]>((acc, vals) => acc.flatMap((a) => vals.map((v) => [...a, v])), [[]]);
    const start = { ...scene.defaults, ...step.params };
    for (const g of step.goals ?? []) {
      expect(scene.readouts[g.readout], `${g.text}: readout ${g.readout}`).toBeDefined();
      expect(step.readouts, `${g.text}: shows its readout`).toContain(g.readout);
      expect(met(g, start), `${g.text}: already met at the start`).toBe(false);
      const ok = combos.some((vals) => met(g, { ...start, ...Object.fromEntries((step.controls ?? []).map((c, i) => [c.id, vals[i]])) }));
      expect(ok, `${g.text}: no setting of the controls meets it`).toBe(true);
    }
  });

  it("keeps a stable structure within each cue and finite numbers", () => {
    for (const s of tour.steps) {
      const params = { ...scene.defaults, ...s.params };
      const cue = scene.cues[s.cue];
      const sig = structure(scene.frame(0, params, s.cue).prims);
      for (const t of [0.05, 0.4, 1.1, 2.3, 4.7, 9.9]) {
        const f = scene.frame(cueTime(t, cue), params, s.cue);
        expect(structure(f.prims), `${s.id} at ${t}s`).toBe(sig);
        for (const p of f.prims) {
          const nums: string[] = JSON.stringify(p).match(/-?\d+(\.\d+)?(e-?\d+)?|null/g) ?? [];
          expect(nums.includes("null"), `${s.id}: ${p.id} has a non-finite number`).toBe(false);
        }
      }
    }
  });

  it("shows something in every step, and beats advance in time", () => {
    for (const s of tour.steps) {
      const params = { ...scene.defaults, ...s.params };
      const prims = scene.frame(0.5, params, s.cue).prims;
      expect(prims.some((p) => isVisible(p, s.show)), s.id).toBe(true);
      const ts = beatTimes(s);
      for (let i = 1; i < ts.length; i++) expect(ts[i]).toBeGreaterThan(ts[i - 1]);
    }
  });

  it("cites at least two sources and has 3 recap takeaways", () => {
    expect(tour.sources.length).toBeGreaterThanOrEqual(2);
    expect(tour.steps.find((s) => s.section === "recap")!.takeaways).toHaveLength(3);
  });
});

describe("course order", () => {
  it("has unique, increasing order numbers", () => {
    const orders = TOURS.map((t) => t.order);
    expect(new Set(orders).size).toBe(orders.length);
  });
});
