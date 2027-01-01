/**
 * Labels drawn in scenes ("weight 2.0 N", "soft spring", "Stretch (cm)") are
 * written in English by the scene code. A language translates them phrase by
 * phrase (content/i18n/<lang>/labels.ts); numbers and units stay as they are.
 */
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export type Translate = (text: string) => string;

export const identity: Translate = (t) => t;

/** A number with its unit ("0.5 m", "6 N", "2.0 m/s"), the unit optional. */
const NUMBER_UNIT = /[-+−]?\d+(?:[.,]\d+)?(?:\s?(?:kg·m\/s|kg m\/s|m\/s²|m\/s|km\/h|N\/m|N\/kg|kg|cm²|cm³|cm|mm|km|ms|m²|m³|m|N|s|h|g|L|J|W|Pa|Hz|%|°|×))?(?![\p{L}\d])/gu;
const LRI = "\u2066";
const PDI = "\u2069";

/**
 * In a right-to-left label, each number and its unit is wrapped as one
 * left-to-right island, so "کھنچاؤ 6 N" keeps "6 N" in order instead of "N 6".
 */
export const isolateNumbers = (text: string) => text.replace(NUMBER_UNIT, (m) => `${LRI}${m}${PDI}`);

/** Which way a label reads: by its first letter outside number islands. */
export function textDir(text: string): "ltr" | "rtl" {
  const outside = text.replace(/\u2066[^\u2069]*\u2069/g, "");
  const m = /[A-Za-z\u00C0-\u024F]|[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.exec(outside);
  return m && /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(m[0]) ? "rtl" : "ltr";
}

/** One translator per language: longest phrases first, whole words only, cached. */
export function makeTranslator(labels: Record<string, string>, opts: { isolate?: boolean } = {}): Translate {
  const keys = Object.keys(labels).sort((a, b) => b.length - a.length);
  if (!keys.length) return identity;
  const re = new RegExp(`(^|[^\\p{L}])(${keys.map(esc).join("|")})(?=$|[^\\p{L}])`, "gu");
  const cache = new Map<string, string>();
  return (text) => {
    if (!text) return text;
    let out = cache.get(text);
    if (out !== undefined) return out;
    out = labels[text] ?? text.replace(re, (_m, pre: string, phrase: string) => `${pre}${labels[phrase]}`);
    if (opts.isolate) out = isolateNumbers(out);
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
