import Link from "next/link";
import { getDict, langPath, type Lang } from "@/i18n";
import { LanguageMenu } from "./LanguageMenu";
import { NodalMark } from "./NodalMark";
import { ThemeToggle } from "./ThemeToggle";

/** Lessons, the home page and the language follow the page's language; the other pages are in English for now. */
export function SiteHeader({ lang }: { lang: Lang }) {
  const d = getDict(lang).nav;
  const nav = [
    { href: langPath(lang, "/learn"), label: d.lessons, main: true },
    { href: "/dashboard", label: d.progress, main: false },
    { href: "/about", label: d.about, main: false },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-glass backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:gap-3">
        <Link href={langPath(lang, "/")} className="flex items-center gap-2 rounded-md" aria-label={d.home}>
          <NodalMark className="h-7 w-7" />
          <span className="font-display text-xl font-extrabold tracking-tight">Nodal</span>
        </Link>
        <nav aria-label={d.main} className="ms-auto flex items-center gap-1 text-sm">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`rounded-md px-3 py-2 text-ink-2 hover:bg-surface-2 hover:text-ink ${n.main ? "inline-block font-semibold text-ink" : "hidden md:inline-block"}`}>
              {n.label}
            </Link>
          ))}
          <Link href="/search" className="flex items-center gap-2 rounded-md border border-line px-2.5 py-1.5 text-ink-2 hover:text-ink sm:px-3">
            <span>{d.search}</span>
            <kbd className="hidden rounded border border-line px-1 text-xs lg:inline" dir="ltr">
              Ctrl K
            </kbd>
          </Link>
          <LanguageMenu lang={lang} label={d.language} note={d.languageNote} />
          <ThemeToggle toDark={d.toDark} toLight={d.toLight} />
        </nav>
      </div>
    </header>
  );
}
