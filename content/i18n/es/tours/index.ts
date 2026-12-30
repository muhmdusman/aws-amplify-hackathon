/** Tours translated into this language, by tour id. Add a file here and a line below to translate another. */
import type { TourText } from "../../types";
import { massAndWeight } from "./mass-and-weight";
import { newtonsFirstLaw } from "./newtons-first-law";
import { newtonsSecondLaw } from "./newtons-second-law";
import { newtonsThirdLaw } from "./newtons-third-law";
import { simplePendulum } from "./simple-pendulum";
import { speedDistanceTime } from "./speed-distance-time";
import { whatIsAForce } from "./what-is-a-force";

export const TOURS_TEXT: Record<string, TourText> = {
  "speed-distance-time": speedDistanceTime,
  "what-is-a-force": whatIsAForce,
  "newtons-first-law": newtonsFirstLaw,
  "newtons-second-law": newtonsSecondLaw,
  "simple-pendulum": simplePendulum,
  "newtons-third-law": newtonsThirdLaw,
  "mass-and-weight": massAndWeight,
};
