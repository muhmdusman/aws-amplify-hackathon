/** Pure scene registry (no React, no three.js): used by renderers and tests. */
import type { SceneDef } from "../types";
import { cartRaceScene } from "./cartRace";
import { inertiaScene } from "./inertia";
import { pendulumScene } from "./pendulum";

export const SCENES: Record<string, SceneDef> = {
  [inertiaScene.id]: inertiaScene,
  [cartRaceScene.id]: cartRaceScene,
  [pendulumScene.id]: pendulumScene,
};

export function getScene(id: string): SceneDef {
  const s = SCENES[id];
  if (!s) throw new Error(`Unknown scene ${id}`);
  return s;
}
