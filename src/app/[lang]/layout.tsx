import { notFound } from "next/navigation";
import { LABELS } from "@content/i18n";
import { OfflineSupport } from "@/components/OfflineSupport";
import { SiteHeader } from "@/components/SiteHeader";
import { getDict, isLang, LANG_INFO, PREFIXED } from "@/i18n";
import { LangProvider } from "@/i18n/LangProvider";

export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED.map((lang) => ({ lang }));
}

/** Pages in another language: /ur/..., /es/... (lang and direction are also set on <html> before paint). */
export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang) || lang === "en") notFound();
  const dict = getDict(lang);
  return (
    <LangProvider lang={lang} dict={dict} labels={LABELS[lang]}>
      <div lang={lang} dir={LANG_INFO[lang].dir} className="contents">
        <a href="#main" className="skip-link">
          {dict.nav.skip}
        </a>
        <SiteHeader lang={lang} />
        <OfflineSupport />
        {children}
      </div>
    </LangProvider>
  );
}
