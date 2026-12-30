/** The catalogue in a language: translated titles, blurbs, unit names and links. */
import { tourIn } from "@content/i18n";
import { TOURS } from "@content/tours";
import { getDict, langPath, type Lang } from "@/i18n";
import { CATALOG, UNIT_LIST, type CatalogItem } from "./catalog";

export interface LocalItem extends CatalogItem {
  /** False when the lesson opens in English because it isn't translated yet. */
  inLang: boolean;
}

export function catalogIn(lang: Lang): LocalItem[] {
  const d = getDict(lang);
  return CATALOG.map((item) => {
    if (item.kind !== "tour") return { ...item, unitTitle: d.units.advanced, inLang: lang === "en" };
    const base = TOURS.find((t) => t.id === item.id)!;
    const { tour, translated } = tourIn(base, lang);
    return {
      ...item,
      title: tour.title,
      blurb: tour.blurb,
      unitTitle: d.units[item.unit as keyof typeof d.units] ?? item.unitTitle,
      href: translated ? langPath(lang, item.href) : item.href,
      inLang: translated,
      // Search finds a lesson by its words in either language.
      keywords: translated && lang !== "en" ? [...item.keywords, ...tour.steps.map((s) => s.title), ...tour.steps.flatMap((s) => s.terms.map((x) => x.word))] : item.keywords,
    };
  });
}

export function unitsIn(lang: Lang) {
  const d = getDict(lang);
  return UNIT_LIST.map((u) => ({ ...u, title: d.units[u.id as keyof typeof d.units] ?? u.title }));
}
