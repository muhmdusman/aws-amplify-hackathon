import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTour, neighbours, TOURS } from "@content/tours";
import { TourPlayer } from "@/tours/ui/TourPlayer";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOURS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = getTour(slug);
  return t ? { title: t.title, description: t.blurb } : {};
}

export default async function TourPage({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;
  const tour = getTour(slug);
  if (!tour) notFound();
  const { prev, next } = neighbours(tour);
  return (
    <TourPlayer
      tour={tour}
      prev={prev && { slug: prev.slug, title: prev.title }}
      next={next && { slug: next.slug, title: next.title }}
      lessonNumber={TOURS.indexOf(tour) + 1}
      total={TOURS.length}
    />
  );
}
