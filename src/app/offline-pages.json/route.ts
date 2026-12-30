/** The pages "Save lessons for offline" downloads (read by public/sw.js). Built once, at build time. */
import { TOUR_TEXT } from "@content/i18n";
import { TOURS } from "@content/tours";
import { langPath, PREFIXED } from "@/i18n/config";
import { offlinePages } from "@/lib/offline";

export const dynamic = "force-static";

export function GET() {
  const byLang = Object.fromEntries(
    PREFIXED.map((l) => [l, [langPath(l, "/"), langPath(l, "/learn"), ...TOURS.filter((t) => TOUR_TEXT[l][t.id]).map((t) => langPath(l, `/learn/${t.slug}`))]]),
  );
  return Response.json({ pages: offlinePages(TOURS.map((t) => t.slug)), byLang });
}
