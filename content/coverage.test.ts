import { describe, expect, it } from "vitest";
import coverage from "./coverage.json";
import { LESSONS } from "@/lessons/registry";

const ids = new Set(coverage.concepts.map((c) => c.id));

describe("coverage.json is honest", () => {
  it("has unique ids and valid prerequisites", () => {
    expect(ids.size).toBe(coverage.concepts.length);
    for (const c of coverage.concepts) for (const p of c.prerequisites) expect(ids.has(p), `${c.id} → ${p}`).toBe(true);
  });

  it("every lesson appears with the same status", () => {
    for (const l of LESSONS) {
      const c = coverage.concepts.find((x) => x.lessonId === l.id);
      expect(c, l.id).toBeDefined();
      expect(c!.status).toBe(l.status);
    }
  });

  it("no concept claims built/verified without a real lesson", () => {
    for (const c of coverage.concepts) {
      if (c.status === "built" || c.status === "verified") {
        expect(LESSONS.some((l) => l.id === c.lessonId), c.id).toBe(true);
      }
    }
  });

  it("covers grades 8 to 12", () => {
    for (const g of ["8", "9", "10", "11", "12"]) expect(coverage.concepts.some((c) => c.grade === g), g).toBe(true);
  });
});
