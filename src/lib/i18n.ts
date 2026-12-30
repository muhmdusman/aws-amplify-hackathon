/**
 * Tiny i18n layer. UI strings live in src/locales/ui.en.json; lesson strings
 * are extracted to src/locales/en.json (npm run i18n:extract). A future
 * ur.json with the same keys drops in without code changes. Numbers, units
 * and formulas are always rendered inside dir="ltr" spans.
 */
import ui from "@/locales/ui.en.json";

export type UiKey = keyof typeof ui;

export function t(key: UiKey, vars?: Record<string, string | number>): string {
  let s: string = ui[key];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export const LOCALE = "en";
export const DIR: "ltr" | "rtl" = "ltr";
