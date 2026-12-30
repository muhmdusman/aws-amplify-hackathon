/**
 * Labels drawn in scenes ("weight 2.0 N", "soft spring", "Stretch (cm)") are
 * written in English by the scene code. A language translates them phrase by
 * phrase (content/i18n/<lang>/labels.ts); numbers and units stay as they are.
 */
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export type Translate = (text: string) => string;

export const identity: Translate = (t) => t;

/** One translator per language: longest phrases first, whole words only, cached. */
export function makeTranslator(labels: Record<string, string>): Translate {
  const keys = Object.keys(labels).sort((a, b) => b.length - a.length);
  if (!keys.length) return identity;
  const re = new RegExp(`(^|[^\\p{L}])(${keys.map(esc).join("|")})(?=$|[^\\p{L}])`, "gu");
  const cache = new Map<string, string>();
  return (text) => {
    if (!text) return text;
    let out = cache.get(text);
    if (out !== undefined) return out;
    out = labels[text] ?? text.replace(re, (_m, pre: string, phrase: string) => `${pre}${labels[phrase]}`);
    if (cache.size > 4000) cache.clear();
    cache.set(text, out);
    return out;
  };
}

/** The words left in a label once numbers, units and symbols are taken out: what a language must translate. */
export function labelWords(text: string): string {
  return text
    .replace(/[-+−]?\d+(?:[.,]\d+)?/g, " ")
    .replace(/\b(?:N|kg|g|m|cm|mm|km|s|ms|h|m\/s²?|m\/s|km\/h|N\/m|J|W|Pa|Hz|°|%|rad|kg·m\/s|kg m\/s)(?=$|[^\p{L}])/gu, " ")
    .replace(/[():=·,×÷/+\-−–—→←↑↓≈%°²³'’"“”]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
