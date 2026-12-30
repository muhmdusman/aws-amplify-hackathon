/** "Read aloud" explains every card a step shows, in plain spoken sentences. */
import { describe, expect, it } from "vitest";
import { TOURS } from "@content/tours";
import { explainLines, spokenUnit } from "../narration";

describe("explain aloud", () => {
  it("says units without the bracketed symbol", () => {
    expect(spokenUnit("newtons (N)")).toBe("newtons");
    expect(spokenUnit("metres per second squared (m/s²)")).toBe("metres per second squared");
    expect(spokenUnit("")).toBe("");
  });

  it.each(TOURS.map((t) => [t.id, t] as const))("%s: every step is explained in full, with nothing left unread", (_id, tour) => {
    for (const step of tour.steps) {
      const lines = explainLines(step);
      const all = lines.map((l) => l.text).join(" ");
      expect(lines[0], step.id).toEqual({ part: "picture", text: expect.stringContaining(step.alt.slice(0, 20)) });
      for (const l of lines) {
        expect(l.text, `${step.id}: ${l.text}`).not.toMatch(/[{}\\]|undefined/);
        expect(l.text.trim(), step.id).toMatch(/[.!?]$/);
      }
      for (const t of step.terms) expect(all).toContain(t.meaning.replace(/\.$/, ""));
      if (step.law) for (const s of step.law.symbols) expect(all).toContain(s.name);
      if (step.law) expect(all).toContain(step.law.spoken.replace(/\.$/, ""));
      for (const g of step.goals ?? []) expect(all).toContain(g.text.replace(/\.$/, ""));
      for (const k of step.takeaways ?? []) expect(all).toContain(k.replace(/\.$/, ""));
      if (step.quiz) for (const o of step.quiz.options) expect(all).toContain(o.text);
      if (step.misconception) expect(all).toContain(step.misconception.right.replace(/\.$/, ""));
    }
  });

  it("follows the order of the cards on screen", () => {
    const law = TOURS.flatMap((t) => t.steps).find((s) => s.law && s.terms.length)!;
    const parts = explainLines(law).map((l) => l.part);
    expect(parts.indexOf("picture")).toBe(0);
    expect(parts.findIndex((p) => p.startsWith("term-"))).toBeLessThan(parts.indexOf("law"));
    expect(parts.indexOf("law")).toBeLessThan(parts.findIndex((p) => p.startsWith("symbol-")));
  });
});
