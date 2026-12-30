import type { Metadata } from "next";
import { LearnPage, learnMetadata } from "@/components/pages/LearnPage";
import { isLang } from "@/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/learn">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? learnMetadata(lang) : {};
}

export default async function Page({ params }: PageProps<"/[lang]/learn">) {
  const { lang } = await params;
  return isLang(lang) ? <LearnPage lang={lang} /> : null;
}
