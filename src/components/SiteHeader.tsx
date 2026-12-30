import Link from "next/link";
import { t } from "@/lib/i18n";
import { ThemeToggle } from "./ThemeToggle";
import { NodalMark } from "./NodalMark";

const NAV = [
  { href: "/learn", label: "Lessons" },
  { href: "/dashboard", label: t("nav.dashboard") },
  { href: "/about", label: t("nav.about") },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-glass backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 rounded-md" aria-label={t("nav.home")}>
          <NodalMark className="h-7 w-7" />
          <span className="font-display text-xl font-extrabold tracking-tight">Nodal</span>
        </Link>
        <nav aria-label="Main" className="ms-auto flex items-center gap-1 text-sm">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-md px-3 py-2 text-ink-2 hover:bg-surface-2 hover:text-ink ${n.href === "/learn" ? "inline-block font-semibold text-ink" : "hidden md:inline-block"}`}
            >
              {n.label}
            </Link>
          ))}
          <Link
            href="/search"
            className="flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-ink-2 hover:text-ink"
          >
            <span>{t("nav.search")}</span>
            <kbd className="hidden rounded border border-line px-1 text-xs sm:inline" dir="ltr">
              Ctrl K
            </kbd>
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
