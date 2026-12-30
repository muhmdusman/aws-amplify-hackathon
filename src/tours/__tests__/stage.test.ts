import { describe, expect, it } from "vitest";
import { createStageStore } from "../stage";

describe("stage clock", () => {
  const make = () => createStageStore({ sceneId: "forces", cue: "push", params: {}, view: { target: [0, 0, 0], radius: 1 } });

  it("advances by real time × speed × time scale, at most 0.1 s per frame", () => {
    const s = make();
    s.getState().set({ speed: 0.5, timeScale: 2 });
    s.getState().tick(0.05);
    expect(s.getState().t).toBeCloseTo(0.05, 12);
    s.getState().tick(5); // a long stall counts as 0.1 s
    expect(s.getState().t).toBeCloseTo(0.15, 12);
  });

  it("waits just before a hold point until it is released (read aloud)", () => {
    const s = make();
    s.getState().set({ holdAt: 1 });
    for (let i = 0; i < 100; i++) s.getState().tick(0.05);
    expect(s.getState().t).toBeLessThan(1);
    expect(s.getState().t).toBeGreaterThan(0.99);
    s.getState().set({ holdAt: null });
    s.getState().tick(0.05);
    expect(s.getState().t).toBeGreaterThan(1);
  });

  it("does not move while paused", () => {
    const s = make();
    s.getState().set({ playing: false });
    s.getState().tick(0.05);
    expect(s.getState().t).toBe(0);
  });
});
