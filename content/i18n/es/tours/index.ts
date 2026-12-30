/** Tours translated into this language, by tour id. Add a file here and a line below to translate another. */
import type { TourText } from "../../types";
import { areaAndVolume } from "./area-and-volume";
import { circularMotion } from "./circular-motion";
import { friction } from "./friction";
import { massAndWeight } from "./mass-and-weight";
import { momentumAndCollisions } from "./momentum-and-collisions";
import { newtonsFirstLaw } from "./newtons-first-law";
import { newtonsSecondLaw } from "./newtons-second-law";
import { newtonsThirdLaw } from "./newtons-third-law";
import { simplePendulum } from "./simple-pendulum";
import { speedDistanceTime } from "./speed-distance-time";
import { springsAndStretching } from "./springs-and-stretching";
import { typesOfForce } from "./types-of-force";
import { whatIsAForce } from "./what-is-a-force";

export const TOURS_TEXT: Record<string, TourText> = {
  "speed-distance-time": speedDistanceTime,
  "what-is-a-force": whatIsAForce,
  "newtons-first-law": newtonsFirstLaw,
  "newtons-second-law": newtonsSecondLaw,
  "simple-pendulum": simplePendulum,
  "newtons-third-law": newtonsThirdLaw,
  "mass-and-weight": massAndWeight,
  "types-of-force": typesOfForce,
  friction,
  "springs-and-stretching": springsAndStretching,
  "momentum-and-collisions": momentumAndCollisions,
  "circular-motion": circularMotion,
  "area-and-volume": areaAndVolume,
};
