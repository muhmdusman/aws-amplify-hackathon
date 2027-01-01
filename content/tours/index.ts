/** All guided tours in course order, validated once at import. */
import { tourSchema, type Tour, type TourInput } from "@/tours/schema";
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

const RAW: TourInput[] = [
  speedDistanceTime,
  whatIsAForce,
  typesOfForce,
  newtonsFirstLaw,
  newtonsSecondLaw,
  newtonsThirdLaw,
  massAndWeight,
  friction,
  springsAndStretching,
  simplePendulum,
  momentumAndCollisions,
  circularMotion,
  areaAndVolume,
];

export const TOURS: Tour[] = RAW.map((t) => {
  const r = tourSchema.safeParse(t);
  if (!r.success) throw new Error(`Tour ${t.id} is invalid:\n${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n")}`);
  return r.data;
}).sort((a, b) => a.order - b.order);

const BY_SLUG = new Map(TOURS.map((t) => [t.slug, t]));

export function getTour(slug: string): Tour | undefined {
  return BY_SLUG.get(slug);
}

export function neighbours(t: Tour): { prev: Tour | null; next: Tour | null } {
  const i = TOURS.indexOf(t);
  return { prev: TOURS[i - 1] ?? null, next: TOURS[i + 1] ?? null };
}
