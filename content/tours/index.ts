/** All guided tours in course order, validated once at import. */
import { tourSchema, type Tour, type TourInput } from "@/tours/schema";
import { newtonsFirstLaw } from "./newtons-first-law";
import { newtonsSecondLaw } from "./newtons-second-law";
import { simplePendulum } from "./simple-pendulum";

const RAW: TourInput[] = [newtonsFirstLaw, newtonsSecondLaw, simplePendulum];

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
