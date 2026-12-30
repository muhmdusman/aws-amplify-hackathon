/**
 * Languages. English pages keep their addresses (/learn/friction); the others
 * live under a prefix (/ur/learn/friction, /es/learn/friction). Adding a
 * language is a dictionary in src/i18n/dict, translated lessons in
 * content/i18n/<lang>, and an entry here.
 */
export const LANGS = ["en", "ur", "es"] as const;
export type Lang = (typeof LANGS)[number];
/** Languages with a URL prefix. */
export const PREFIXED = LANGS.filter((l) => l !== "en") as Exclude<Lang, "en">[];

export const LANG_INFO: Record<Lang, { name: string; english: string; dir: "ltr" | "rtl"; speech: string }> = {
  en: { name: "English", english: "English", dir: "ltr", speech: "en" },
  ur: { name: "اردو", english: "Urdu", dir: "rtl", speech: "ur-PK" },
  es: { name: "Español", english: "Spanish", dir: "ltr", speech: "es-ES" },
};

export const isLang = (x: string | undefined): x is Lang => !!x && (LANGS as readonly string[]).includes(x);

/** A path in another language: ("ur", "/learn") → "/ur/learn"; English has no prefix. */
export function langPath(lang: Lang, path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (lang === "en") return p;
  return p === "/" ? `/${lang}` : `/${lang}${p}`;
}

/** Splits "/ur/learn/friction" into { lang: "ur", rest: "/learn/friction" }. */
export function splitLangPath(pathname: string): { lang: Lang; rest: string } {
  const m = /^\/([a-z]{2})(\/.*)?$/.exec(pathname);
  if (m && isLang(m[1]) && m[1] !== "en") return { lang: m[1], rest: m[2] || "/" };
  return { lang: "en", rest: pathname || "/" };
}

/** Pages that exist in every language: the home page, the lessons list and the guided tours. */
export const isLocalizedPath = (rest: string) => rest === "/" || rest === "/learn" || /^\/learn\/[a-z0-9-]+\/?$/.test(rest);

/** Where the language menu goes from this page: the same page, or the lessons list if it has no translation. */
export function switchPath(pathname: string, to: Lang): string {
  const { rest } = splitLangPath(pathname);
  return langPath(to, isLocalizedPath(rest) ? rest : "/learn");
}
