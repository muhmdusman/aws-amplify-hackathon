/** A guided tour in a language (the English page and the translated ones share this). */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TOUR_TEXT, tourIn } from "@content/i18n";
import { getTour, neighbours, TOURS } from "@content/tours";
import { langPath, PREFIXED, type Lang } from "@/i18n";
import type { Tour } from "@/tours/schema";
import { TourPlayer } from "@/tours/ui/TourPlayer";

function nav(t: Tour | null, lang: Lang) {
  if (!t) return null;
  const { tour, translated } = tourIn(t, lang);
  return { slug: t.slug, title: tour.title, href: translated ? langPath(lang, `/learn/${t.slug}`) : `/learn/${t.slug}` };
}

/** The same tour in every language it exists in, for search engines (hreflang). */
export function tourAlternates(slug: string): Record<string, string> {
  const t = getTour(slug);
  const out: Record<string, string> = { en: `/learn/${slug}`, "x-default": `/learn/${slug}` };
  if (t) for (const l of PREFIXED) if (TOUR_TEXT[l][t.id]) out[l] = langPath(l, `/learn/${slug}`);
  return out;
}

export function tourMetadata(lang: Lang, slug: string): Metadata {
  const base = getTour(slug);
  if (!base) return {};
  const { tour } = tourIn(base, lang);
  return { title: tour.title, description: tour.blurb, alternates: { canonical: langPath(lang, `/learn/${slug}`), languages: tourAlternates(slug) } };
}

export function TourPage({ lang, slug }: { lang: Lang; slug: string }) {
  const base = getTour(slug);
  if (!base) notFound();
  const { tour } = tourIn(base, lang);
  const { prev, next } = neighbours(base);
  return <TourPlayer tour={tour} prev={nav(prev, lang)} next={nav(next, lang)} lessonNumber={TOURS.indexOf(base) + 1} total={TOURS.length} />;
}
