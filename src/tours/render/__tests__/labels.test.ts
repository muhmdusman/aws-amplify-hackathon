import { describe, expect, it } from "vitest";
import { labelPriority, placeLabels, type LabelBox, type Placed } from "../labels";

const overlaps = (a: Placed, b: Placed, w = 70, h = 22) => a.x < b.x + w && a.x + w > b.x && a.y < b.y + h && a.y + h > b.y;

describe("label placement", () => {
  it("hides labels anchored far off the canvas", () => {
    const p = placeLabels([{ id: "far", x: -200, y: 50, w: 60, h: 22, priority: 1 }], 400, 300);
    expect(p).toHaveLength(0);
  });

  it("keeps near-edge labels fully inside the canvas", () => {
    const [p] = placeLabels([{ id: "edge", x: 2, y: 150, w: 80, h: 22, priority: 1 }], 400, 300);
    expect(p.x).toBeGreaterThanOrEqual(4);
    const [q] = placeLabels([{ id: "edge", x: 398, y: 298, w: 80, h: 22, priority: 1 }], 400, 300);
    expect(q.x + 80).toBeLessThanOrEqual(396);
    expect(q.y + 22).toBeLessThanOrEqual(296);
  });

  it("separates overlapping labels and never overlaps them", () => {
    const boxes = Array.from({ length: 6 }, (_, i) => ({ id: `l${i}`, x: 200, y: 150, w: 70, h: 22, priority: i }));
    const placed = placeLabels(boxes, 400, 300);
    for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) expect(overlaps(placed[i], placed[j])).toBe(false);
    expect(placed[0].id).toBe("l5"); // highest priority placed first, at its anchor
    expect(placed[0]).toEqual({ id: "l5", x: 165, y: 139 });
    expect(placed.map((q) => q.id)).toEqual(["l5", "l4", "l3"]); // anchor, above, below; no room for the rest
  });

  it("slides a label sideways when the rows above and below are taken", () => {
    const placed = placeLabels(
      [
        { id: "name", x: 100, y: 150, w: 60, h: 22, priority: 3 },
        { id: "up", x: 100, y: 123, w: 60, h: 22, priority: 3 },
        { id: "down", x: 100, y: 177, w: 60, h: 22, priority: 3 },
        { id: "arrow", x: 150, y: 150, w: 60, h: 22, priority: 2 },
      ],
      400,
      300,
    );
    const arrow = placed.find((q) => q.id === "arrow")!;
    expect(arrow).toEqual({ id: "arrow", x: 154, y: 139 }); // left edge 4 px right of its anchor
  });

  it("remembers where a label went, so it doesn't jump back and forth", () => {
    const memory = new Map<string, number>();
    const a: LabelBox = { id: "a", x: 200, y: 150, w: 70, h: 22, priority: 5 };
    const b: LabelBox = { id: "b", x: 205, y: 152, w: 70, h: 22, priority: 1 };
    const first = placeLabels([a, b], 400, 300, 28, memory).find((p) => p.id === "b")!;
    expect(first.y).toBeLessThan(139); // moved up a row
    // Next frame "a" has moved away, but "b" keeps its spot instead of jumping home and back.
    const second = placeLabels([{ ...a, x: 330 }, b], 400, 300, 28, memory).find((p) => p.id === "b")!;
    expect(second.y).toBe(first.y);
  });

  it("places highlighted labels first, then names, then arrow labels", () => {
    expect(labelPriority("arrow", true)).toBeGreaterThan(labelPriority("label", false));
    expect(labelPriority("label", false)).toBeGreaterThan(labelPriority("arrow", false));
    expect(labelPriority("bar", false)).toBe(labelPriority("arrow", false));
  });
});
