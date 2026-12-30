/** The pages "Save lessons for offline" downloads (read by public/sw.js). Built once, at build time. */
import { TOURS } from "@content/tours";
import { offlinePages } from "@/lib/offline";

export const dynamic = "force-static";

export function GET() {
  return Response.json({ pages: offlinePages(TOURS.map((t) => t.slug)) });
}
