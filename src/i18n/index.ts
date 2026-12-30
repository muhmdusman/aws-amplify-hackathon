import { LANG_INFO, type Lang } from "./config";
import { en, type Dict } from "./dict/en";
import { es } from "./dict/es";
import { ur } from "./dict/ur";

export type { Dict } from "./dict/en";
export * from "./config";

const DICTS: Record<Lang, Dict> = { en, ur, es };

export const getDict = (lang: Lang): Dict => DICTS[lang];

/** Fills {name} slots: fill("Step {n} of {total}", { n: 2, total: 9 }). */
export function fill(s: string, vars: Record<string, string | number> = {}): string {
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export const dirOf = (lang: Lang) => LANG_INFO[lang].dir;
