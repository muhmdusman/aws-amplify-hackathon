import type { Metadata } from "next";
import { TOURS } from "@content/tours";
import { TourPage, tourMetadata } from "@/components/pages/TourPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOURS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return tourMetadata("en", slug);
}

export default async function Page({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;
  return <TourPage lang="en" slug={slug} />;
}
