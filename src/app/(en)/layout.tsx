import { OfflineSupport } from "@/components/OfflineSupport";
import { SiteHeader } from "@/components/SiteHeader";
import { getDict } from "@/i18n";
import { LangProvider } from "@/i18n/LangProvider";

/** English pages: the original addresses, with no prefix. */
export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  const dict = getDict("en");
  return (
    <LangProvider lang="en" dict={dict}>
      <a href="#main" className="skip-link">
        {dict.nav.skip}
      </a>
      <SiteHeader lang="en" />
      <OfflineSupport />
      {children}
    </LangProvider>
  );
}
