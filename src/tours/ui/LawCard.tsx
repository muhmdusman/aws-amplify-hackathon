"use client";
import katex from "katex";
import "katex/dist/katex.min.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import type { TourStep } from "../schema";

const OPTS = { throwOnError: false, output: "html" as const, strict: "ignore" as const, trust: (c: { command: string }) => c.command === "\\htmlData" };

/** \sym{key}{tex} marks a symbol that can be linked to the scene. */
export function prepareLaw(tex: string): string {
  return tex.replace(/\\sym\{([A-Za-z0-9]+)\}/g, "\\htmlData{sym=$1}");
}

export function renderTex(tex: string): string {
  return katex.renderToString(prepareLaw(tex), OPTS);
}

export function LawCard({ law, active, onHover }: { law: NonNullable<TourStep["law"]>; active: number | null; onHover: (i: number | null) => void }) {
  const html = useMemo(() => renderTex(law.latex), [law.latex]);
  const eq = useRef<HTMLDivElement>(null);
  const keys = useMemo(() => [...law.latex.matchAll(/\\sym\{([A-Za-z0-9]+)\}/g)].map((m) => m[1]), [law.latex]);
  // Click pins a symbol; hover and focus preview one without changing the pin.
  const [pinned, setPinned] = useState<number | null>(null);
  const { dict } = useLang();

  useEffect(() => {
    const host = eq.current;
    if (!host) return;
    for (const el of host.querySelectorAll<HTMLElement>("[data-sym]")) {
      const i = keys.indexOf(el.dataset.sym ?? "");
      el.classList.toggle("sym-active", active !== null && i === active);
    }
  }, [active, keys]);

  return (
    <section className="rounded-2xl border border-line bg-surface p-4" aria-label={dict.player.rule}>
      <p className="text-[17px] leading-relaxed">{law.words}</p>
      <div ref={eq} className="law-eq my-3 overflow-x-auto rounded-xl bg-surface-2 px-3 py-4 text-center text-2xl" dir="ltr" role="math" aria-label={law.spoken} dangerouslySetInnerHTML={{ __html: html }} />
      <ul className="flex flex-col gap-1.5" aria-label={dict.player.symbols}>
        {law.symbols.map((s, i) => (
          <li key={s.name}>
            <button
              type="button"
              className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2 text-start ${active === i ? "border-grab bg-grab/15" : "border-line hover:border-ink-2"}`}
              onMouseEnter={() => onHover(i)}
              onMouseLeave={() => onHover(pinned)}
              onFocus={() => onHover(i)}
              onBlur={() => onHover(pinned)}
              onClick={() => {
                const next = pinned === i ? null : i;
                setPinned(next);
                onHover(next ?? i);
              }}
              aria-pressed={pinned === i}
            >
              <span className="min-w-10 pt-0.5 text-center text-xl" dir="ltr" dangerouslySetInnerHTML={{ __html: katex.renderToString(s.tex, OPTS) }} />
              <span className="flex flex-col">
                <span className="font-semibold">
                  {s.name} <span className="font-normal text-ink-2">· {s.unit}</span>
                </span>
                <span className="text-[15px] text-ink-2">{s.meaning}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {law.note && <p className="mt-3 text-sm text-ink-2">{law.note}</p>}
    </section>
  );
}
