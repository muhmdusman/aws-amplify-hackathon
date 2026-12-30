import type { Metadata } from "next";
import { TOUR_TEXT } from "@content/i18n";
import { TOURS } from "@content/tours";
import { TourPage, tourMetadata } from "@/components/pages/TourPage";
import { isLang } from "@/i18n";

export const dynamicParams = false;

/** Only tours that are translated get a page in that language; the others link to English. */
export async function generateStaticParams({ params }: { params: { lang: string } }) {
  const { lang } = params;
  if (!isLang(lang) || lang === "en") return [];
  return TOURS.filter((t) => TOUR_TEXT[lang][t.id]).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/learn/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  return isLang(lang) ? tourMetadata(lang, slug) : {};
}

export default async function Page({ params }: PageProps<"/[lang]/learn/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) return null;
  return <TourPage lang={lang} slug={slug} />;
}
