import type { Metadata } from "next";
import { HomePage, homeMetadata } from "@/components/pages/HomePage";
import { isLang } from "@/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? homeMetadata(lang) : {};
}

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  return isLang(lang) ? <HomePage lang={lang} /> : null;
}
