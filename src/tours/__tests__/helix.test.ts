/** The 3D spring keeps a round wire of the same thickness however far it is stretched. */
import { describe, expect, it } from "vitest";
import { HELIX_PER_COIL, HELIX_RADIAL, helixIndex, helixVertexCount, wireRadius, writeHelix } from "../render/helix";

function build(coils: number, r: number, len: number, wire: number) {
  const n = helixVertexCount(coils);
  const pos = new Float32Array(n * 3);
  const nrm = new Float32Array(n * 3);
  writeHelix(pos, nrm, coils, r, len, wire);
  return { n, pos, nrm };
}

describe("helix (3D spring)", () => {
  it("runs the spring's length, a coil radius out from the axis", () => {
    const { n, pos } = build(10, 0.07, 0.6, 0.008);
    let yMin = Infinity;
    let yMax = -Infinity;
    for (let i = 0; i < n; i++) {
      const [x, y, z] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
      yMin = Math.min(yMin, y);
      yMax = Math.max(yMax, y);
      const d = Math.hypot(x, z);
      expect(d).toBeGreaterThan(0.07 - 0.0081);
      expect(d).toBeLessThan(0.07 + 0.0081);
    }
    // The wire's centre runs from 0 to 0.6 m; its surface reaches at most one wire radius further.
    expect(yMin).toBeGreaterThanOrEqual(-0.0081);
    expect(yMin).toBeLessThan(0);
    expect(yMax).toBeLessThanOrEqual(0.6081);
    expect(yMax).toBeGreaterThan(0.6);
  });

  it("keeps the wire the same thickness for a short and a long spring", () => {
    for (const len of [0.1, 0.5, 1.2]) {
      const { n, pos, nrm } = build(8, 0.06, len, 0.01);
      const rings = n / HELIX_RADIAL;
      for (let i = 0; i < rings; i += 7) {
        // Each ring's points sit one wire radius from the ring's centre, along their unit normals.
        let cx = 0;
        let cy = 0;
        let cz = 0;
        for (let j = 0; j < HELIX_RADIAL; j++) {
          const o = (i * HELIX_RADIAL + j) * 3;
          cx += pos[o] / HELIX_RADIAL;
          cy += pos[o + 1] / HELIX_RADIAL;
          cz += pos[o + 2] / HELIX_RADIAL;
        }
        for (let j = 0; j < HELIX_RADIAL; j++) {
          const o = (i * HELIX_RADIAL + j) * 3;
          expect(Math.hypot(pos[o] - cx, pos[o + 1] - cy, pos[o + 2] - cz)).toBeCloseTo(0.01, 6);
          expect(Math.hypot(nrm[o], nrm[o + 1], nrm[o + 2])).toBeCloseTo(1, 6);
        }
      }
    }
  });

  it("winds every triangle to face away from the wire's centre line", () => {
    const coils = 4;
    const [r, len] = [0.06, 0.4];
    const { pos } = build(coils, r, len, 0.01);
    const idx = helixIndex(coils);
    const n = coils * HELIX_PER_COIL;
    expect(idx.length).toBe(n * HELIX_RADIAL * 6);
    const centre = (k: number) => {
      const f = Math.floor(k / HELIX_RADIAL) / n;
      const th = f * coils * Math.PI * 2;
      return [r * Math.cos(th), f * len, r * Math.sin(th)];
    };
    const inward: number[] = [];
    for (let t = 0; t < idx.length; t += 3) {
      const ks = [idx[t], idx[t + 1], idx[t + 2]];
      const [a, b, c] = ks.map((k) => [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]]);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const face = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const out = [0, 1, 2].map((d) => (a[d] + b[d] + c[d]) / 3 - ks.map(centre).reduce((s, q) => s + q[d] / 3, 0));
      if (face[0] * out[0] + face[1] * out[1] + face[2] * out[2] <= 0) inward.push(t / 3);
    }
    expect(inward).toEqual([]);
  });

  it("uses the given wire radius, or one in proportion to the coil", () => {
    expect(wireRadius(0.1, 0.02)).toBe(0.02);
    expect(wireRadius(0.1)).toBeCloseTo(0.012, 9);
    expect(wireRadius(0.01)).toBe(0.004);
  });
});
