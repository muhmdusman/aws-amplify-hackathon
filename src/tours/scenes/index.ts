/** Pure scene registry (no React, no three.js): used by renderers and tests. */
import type { SceneDef } from "../types";
import { cartRaceScene } from "./cartRace";
import { circularScene } from "./circular";
import { cradleScene } from "./cradle";
import { collisionsScene } from "./collisions";
import { forcesScene } from "./forces";
import { forceTypesScene } from "./forceTypes";
import { frictionScene } from "./frictionPull";
import { inertiaScene } from "./inertia";
import { massWeightScene } from "./massWeight";
import { pendulumScene } from "./pendulum";
import { speedScene } from "./speed";
import { springsScene } from "./springs";
import { thirdLawScene } from "./thirdLaw";
import { volumeScene } from "./volume";

export const SCENES: Record<string, SceneDef> = Object.fromEntries(
  [speedScene, forcesScene, forceTypesScene, inertiaScene, cartRaceScene, thirdLawScene, massWeightScene, frictionScene, springsScene, pendulumScene, collisionsScene, circularScene, volumeScene, cradleScene].map((s) => [s.id, s]),
);

export function getScene(id: string): SceneDef {
  const s = SCENES[id];
  if (!s) throw new Error(`Unknown scene ${id}`);
  return s;
}
