/** The lessons list in a language. */
import type { Metadata } from "next";
import { translatedCount } from "@content/i18n";
import { TOURS } from "@content/tours";
import { LearnIndex } from "@/components/catalog/LearnIndex";
import { OfflineCard } from "@/components/catalog/OfflineCard";
import { fill, getDict, langPath, LANG_INFO, PREFIXED, type Lang } from "@/i18n";
import { ROADMAP, START_PATH } from "@/lessons/catalog";
import { catalogIn, unitsIn } from "@/lessons/catalog-i18n";

export function learnMetadata(lang: Lang): Metadata {
  const d = getDict(lang).learn;
  const languages: Record<string, string> = { en: "/learn", "x-default": "/learn" };
  for (const l of PREFIXED) languages[l] = langPath(l, "/learn");
  return { title: d.title, description: d.metaDescription, alternates: { canonical: langPath(lang, "/learn"), languages } };
}

export function LearnPage({ lang }: { lang: Lang }) {
  const d = getDict(lang).learn;
  const done = translatedCount(lang);
  return (
    <main id="main" className="paper min-h-[calc(100dvh-3.5rem)]">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="font-display text-4xl font-extrabold">{d.title}</h1>
        <p className="mt-1 max-w-2xl text-lg text-ink-2">{d.intro}</p>
        {lang !== "en" && done < TOURS.length && (
          <p className="mt-2 max-w-2xl text-sm text-ink-2" data-testid="translated-count">
            {fill(d.translatedCount, { n: done, total: TOURS.length, language: LANG_INFO[lang].name })}
          </p>
        )}
        <OfflineCard lessons={TOURS.length} />
        <LearnIndex
          items={catalogIn(lang)}
          units={unitsIn(lang)}
          planned={lang === "en" ? ROADMAP.map((c) => ({ id: c.id, title: c.title, unit: c.unit, grades: c.grades })) : []}
          startPath={START_PATH}
        />
      </div>
    </main>
  );
}
