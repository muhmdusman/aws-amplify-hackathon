import { describe, expect, it } from "vitest";
import { placeLabels } from "../labels";

describe("label placement", () => {
  it("hides labels anchored far off the canvas", () => {
    const p = placeLabels([{ id: "far", x: -200, y: 50, w: 60, h: 22, priority: 1 }], 400, 300);
    expect(p).toHaveLength(0);
  });

  it("keeps near-edge labels fully inside the canvas", () => {
    const [p] = placeLabels([{ id: "edge", x: 2, y: 150, w: 80, h: 22, priority: 1 }], 400, 300);
    expect(p.x).toBeGreaterThanOrEqual(4);
  });

  it("separates overlapping labels and never overlaps them", () => {
    const boxes = Array.from({ length: 4 }, (_, i) => ({ id: `l${i}`, x: 200, y: 150, w: 70, h: 22, priority: i }));
    const placed = placeLabels(boxes, 400, 300);
    for (let i = 0; i < placed.length; i++)
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i];
        const b = placed[j];
        const overlap = a.x < b.x + 70 && a.x + 70 > b.x && a.y < b.y + 22 && a.y + 22 > b.y;
        expect(overlap).toBe(false);
      }
    expect(placed[0].id).toBe("l3"); // highest priority placed first
  });
});
