"use client";
/**
 * Language choice in the header. Each language links to the same page in
 * that language (or its lessons list, for pages that aren't translated), and
 * the choice is remembered on this device.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LANG_INFO, LANGS, switchPath, type Lang } from "@/i18n/config";

export function LanguageMenu({ lang, label, note }: { lang: Lang; label: string; note: string }) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="language-list"
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-9 items-center gap-1.5 rounded-md px-2 text-ink-2 hover:bg-surface-2 hover:text-ink"
        data-testid="language-button"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.8 3.8 5.8 3.8 9s-1.2 6.2-3.8 9c-2.6-2.8-3.8-5.8-3.8-9S9.4 5.8 12 3Z" />
        </svg>
        <span className="hidden sm:inline">{LANG_INFO[lang].name}</span>
        <span className="sr-only">
          {label}: {LANG_INFO[lang].name}
        </span>
      </button>
      {open && (
        <div id="language-list" className="absolute end-0 top-full z-50 mt-1 w-60 rounded-xl border border-line bg-surface p-2 shadow-lab">
          <p className="px-2 pb-1 text-xs text-ink-2">{note}</p>
          <ul>
            {LANGS.map((l) => (
              <li key={l}>
                <Link
                  href={switchPath(pathname, l)}
                  hrefLang={l}
                  lang={l}
                  dir={LANG_INFO[l].dir}
                  aria-current={l === lang ? "true" : undefined}
                  onClick={() => {
                    try {
                      localStorage.setItem("nodal.lang", l);
                    } catch {
                      // Storage blocked: the link still works.
                    }
                    setOpen(false);
                  }}
                  className={`flex items-center justify-between rounded-lg px-2 py-2 font-semibold hover:bg-surface-2 ${l === lang ? "text-accent" : ""}`}
                >
                  <span>{LANG_INFO[l].name}</span>
                  <span className="text-xs font-normal text-ink-2" dir="ltr">
                    {LANG_INFO[l].english}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
