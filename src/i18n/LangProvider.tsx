"use client";
/**
 * The page's language for client components: its code, its interface text,
 * and a translator for the labels drawn in scenes. Server pages pass the one
 * dictionary they need, so a page carries only its own language.
 */
import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import type { Dict } from "./dict/en";
import { LANG_INFO, type Lang } from "./config";
import { makeTranslator, type Translate } from "./labels";

interface LangValue {
  lang: Lang;
  dict: Dict;
  /** Translates a label drawn in a scene. */
  tl: Translate;
}

const LangContext = createContext<LangValue | null>(null);

export function LangProvider({ lang, dict, labels, children }: { lang: Lang; dict: Dict; labels?: Record<string, string>; children: ReactNode }) {
  // The page's language and direction also go on <html>, for the browser, screen readers and the voice.
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = LANG_INFO[lang].dir;
  }, [lang]);
  const value = useMemo(() => ({ lang, dict, tl: makeTranslator(labels ?? {}, { isolate: LANG_INFO[lang].dir === "rtl" }) }), [lang, dict, labels]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangValue {
  const v = useContext(LangContext);
  if (!v) throw new Error("useLang outside LangProvider");
  return v;
}
