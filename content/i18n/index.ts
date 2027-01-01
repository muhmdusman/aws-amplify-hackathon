/**
 * Translated lessons. Each language lists the tours it has words for; a tour
 * without them opens in English (marked so on the lessons list).
 */
import { LANG_INFO, type Lang } from "@/i18n/config";
import { isolateNumbers } from "@/i18n/labels";
import type { Tour } from "@/tours/schema";
import { TOURS } from "../tours";
import { esLabels } from "./es/labels";
import { TOURS_TEXT as esTours } from "./es/tours";
import { localizeTour, mapTourText } from "./localize";
import type { TourText } from "./types";
import { urLabels } from "./ur/labels";
import { TOURS_TEXT as urTours } from "./ur/tours";

export type { TourText } from "./types";

/** By language, by tour id. */
export const TOUR_TEXT: Record<Exclude<Lang, "en">, Record<string, TourText>> = {
  ur: urTours,
  es: esTours,
};

export const LABELS: Record<Lang, Record<string, string>> = { en: {}, ur: urLabels, es: esLabels };

/**
 * The tour in a language, and whether it is really translated (else it is the English tour).
 * In a right-to-left language each number and its unit ("0.5 m") is kept as one
 * left-to-right island, so it doesn't show as "m 0.5".
 */
export function tourIn(tour: Tour, lang: Lang): { tour: Tour; translated: boolean } {
  if (lang === "en") return { tour, translated: true };
  const text = TOUR_TEXT[lang][tour.id];
  if (!text) return { tour, translated: false };
  const out = localizeTour(tour, text);
  return { tour: LANG_INFO[lang].dir === "rtl" ? mapTourText(out, isolateNumbers) : out, translated: true };
}

export const toursIn = (lang: Lang) => TOURS.map((t) => ({ ...tourIn(t, lang), id: t.id }));

export const translatedCount = (lang: Lang) => (lang === "en" ? TOURS.length : Object.keys(TOUR_TEXT[lang]).length);
