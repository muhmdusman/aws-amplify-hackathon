/** Area = length × width and volume = length × width × height, through what the volume scene draws. */
import { describe, expect, it } from "vitest";
import { getScene } from "../scenes";
import { doubled, litres, TANK } from "../scenes/volume";
import type { Prim } from "../types";

const s = getScene("volume");
const count = (prims: Prim[], prefix: string) => prims.filter((p) => p.id.startsWith(prefix) && !p.hide).length;

describe("volume scene", () => {
  it("12 tiles cover a 4 by 3 floor", () => {
    const f = s.frame(20, s.defaults, "tiles");
    expect(count(f.prims, "tile-")).toBe(12);
    expect(f.readouts!.squares).toBe(12);
    expect(f.readouts!.area).toBe(4 * 3);
  });

  it("a 4 by 3 by 2 box holds 24 cubes, 12 in each layer", () => {
    const f = s.frame(20, s.defaults, "layers");
    expect(count(f.prims, "cube-")).toBe(24);
    for (const layer of [1, 2]) expect(f.prims.filter((p) => p.tags?.includes(`layer-${layer}`) && !p.hide)).toHaveLength(12);
    expect(f.readouts!.volume).toBe(4 * 3 * 2);
    // The bottom layer fills first.
    const early = s.frame(3, s.defaults, "layers");
    expect(early.prims.filter((p) => p.tags?.includes("layer-2") && !p.hide)).toHaveLength(0);
  });

  it("doubling each side doubles the volume, and all three make it 8 times", () => {
    const vols = [0.5, 2, 4.5, 7].map((t) => doubled(t).reduce((a, b) => a * b, 1));
    expect(vols).toEqual([8, 16, 32, 64]);
    const f = s.frame(9, s.defaults, "double");
    expect(count(f.prims, "cube-")).toBe(64);
    expect(f.readouts!.times).toBe(8);
  });

  it("the 50 × 30 × 40 cm tank holds 60 litres (1 litre = 1000 cm³)", () => {
    expect(litres(TANK.l, TANK.w, TANK.h)).toBe(60);
    expect(litres(10, 10, 10)).toBe(1);
    expect(s.frame(20, s.defaults, "tank").readouts!.water).toBeCloseTo(60, 9);
    expect(s.frame(3.5, s.defaults, "tank").readouts!.water).toBeCloseTo(30, 9); // half full, half the litres
  });

  it("try: the box shows exactly l × w × h cubes once it has filled", () => {
    const f = s.frame(6, { l: 5, w: 4, h: 3 }, "try");
    expect(count(f.prims, "cube-")).toBe(60);
    expect(f.readouts!.volume).toBe(60);
    expect(f.readouts!.area).toBe(20);
  });
});
