/**
 * Translated lessons. Each language lists the tours it has words for; a tour
 * without them opens in English (marked so on the lessons list).
 */
import type { Lang } from "@/i18n/config";
import type { Tour } from "@/tours/schema";
import { TOURS } from "../tours";
import { esLabels } from "./es/labels";
import { whatIsAForce as esWhatIsAForce } from "./es/tours/what-is-a-force";
import { localizeTour } from "./localize";
import type { TourText } from "./types";
import { urLabels } from "./ur/labels";
import { whatIsAForce as urWhatIsAForce } from "./ur/tours/what-is-a-force";

export type { TourText } from "./types";

/** By language, by tour id. */
export const TOUR_TEXT: Record<Exclude<Lang, "en">, Record<string, TourText>> = {
  ur: { "what-is-a-force": urWhatIsAForce },
  es: { "what-is-a-force": esWhatIsAForce },
};

export const LABELS: Record<Lang, Record<string, string>> = { en: {}, ur: urLabels, es: esLabels };

/** The tour in a language, and whether it is really translated (else it is the English tour). */
export function tourIn(tour: Tour, lang: Lang): { tour: Tour; translated: boolean } {
  if (lang === "en") return { tour, translated: true };
  const text = TOUR_TEXT[lang][tour.id];
  return text ? { tour: localizeTour(tour, text), translated: true } : { tour, translated: false };
}

export const toursIn = (lang: Lang) => TOURS.map((t) => ({ ...tourIn(t, lang), id: t.id }));

export const translatedCount = (lang: Lang) => (lang === "en" ? TOURS.length : Object.keys(TOUR_TEXT[lang]).length);
