"use client";
/**
 * Interactive equation. KaTeX renders the whole formula; symbols written
 * \bind{token}{...} become focusable sliders (drag sideways, arrow keys,
 * PageUp/PageDown, Home/End). Moving a scene control highlights its symbol.
 */
import katex from "katex";
import "katex/dist/katex.min.css";
import { useEffect, useMemo, useRef } from "react";
import type { Lesson } from "@/lib/schema/lesson";
import { fillValues, formatNumber, fromUnit, nudge, prepareLatex, snap, toUnit } from "@/lib/equation";
import { t } from "@/lib/i18n";
import { useLessonStore, useLessonStoreApi } from "@/lessons/store";

const KATEX_OPTS = {
  throwOnError: false,
  output: "html" as const,
  strict: "ignore" as const,
  trust: (ctx: { command: string }) => ctx.command === "\\htmlData",
};

export function LiveEquation({ lesson, compact = false }: { lesson: Lesson; compact?: boolean }) {
  const api = useLessonStoreApi();
  const params = useLessonStore((s) => s.params);
  const outputs = useLessonStore((s) => s.outputs);
  const active = useLessonStore((s) => s.active);
  const hostRef = useRef<HTMLDivElement>(null);
  const valuesRef = useRef<HTMLDivElement>(null);

  const html = useMemo(() => katex.renderToString(prepareLatex(lesson.equation.latexTemplate), KATEX_OPTS), [lesson]);

  // Wire up bound tokens once per render of the formula.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    exposeBoundTokens(host);
    const cleanups: (() => void)[] = [];
    for (const el of host.querySelectorAll<HTMLElement>("[data-bind]")) {
      const b = lesson.equation.bindings.find((x) => x.token === el.dataset.bind);
      if (!b) continue;
      if (b.outputId) {
        const o = lesson.outputs.find((x) => x.id === b.outputId)!;
        el.dataset.kind = "output";
        el.setAttribute("title", o.label);
        continue;
      }
      const c = lesson.controls.find((x) => x.id === b.controlId);
      if (!c || c.kind !== "range") continue;
      el.dataset.kind = "control";
      el.tabIndex = 0;
      el.setAttribute("role", "slider");
      el.setAttribute("aria-label", `${c.label} (${c.symbolLatex.replace(/\\/g, "")})`);
      el.setAttribute("aria-valuemin", String(c.min));
      el.setAttribute("aria-valuemax", String(c.max));
      el.setAttribute("aria-orientation", "horizontal");

      let startX = 0;
      let startU = 0;
      const onDown = (e: PointerEvent) => {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        startX = e.clientX;
        startU = toUnit(c, api.getState().params[c.id]);
        api.getState().setActive(b.token);
      };
      const onMove = (e: PointerEvent) => {
        if (!el.hasPointerCapture(e.pointerId)) return;
        // 240 px of horizontal drag sweeps the full range.
        const u = startU + (e.clientX - startX) / 240;
        api.getState().setParam(c.id, fromUnit(c, u));
      };
      const onUp = (e: PointerEvent) => {
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        el.dispatchEvent(new CustomEvent("nodal:commit", { bubbles: true }));
      };
      const onKey = (e: KeyboardEvent) => {
        const v = api.getState().params[c.id];
        let next: number | null = null;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") next = nudge(c, v, 1);
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = nudge(c, v, -1);
        else if (e.key === "PageUp") next = nudge(c, v, 1, true);
        else if (e.key === "PageDown") next = nudge(c, v, -1, true);
        else if (e.key === "Home") next = snap(c, c.min);
        else if (e.key === "End") next = snap(c, c.max);
        if (next === null) return;
        e.preventDefault();
        e.stopPropagation();
        api.getState().setParam(c.id, next);
        el.dispatchEvent(new CustomEvent("nodal:commit", { bubbles: true }));
      };
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
      el.addEventListener("keydown", onKey);
      cleanups.push(() => {
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        el.removeEventListener("keydown", onKey);
      });
    }
    return () => cleanups.forEach((f) => f());
  }, [html, lesson, api]);

  // Reflect live values on the tokens (aria + highlight) without re-rendering KaTeX.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    for (const el of host.querySelectorAll<HTMLElement>("[data-bind]")) {
      const b = lesson.equation.bindings.find((x) => x.token === el.dataset.bind);
      if (!b) continue;
      const isActive = active !== null && (b.token === active || b.controlId === active);
      el.classList.toggle("is-active", isActive);
      if (b.controlId) {
        const c = lesson.controls.find((x) => x.id === b.controlId);
        if (c?.kind === "range") {
          el.setAttribute("aria-valuenow", String(params[c.id]));
          el.setAttribute("aria-valuetext", `${params[c.id].toFixed(c.decimals)} ${c.unit}`.trim());
        }
      }
    }
  }, [params, active, lesson]);

  // The substituted line re-renders at most ~12 times per second.
  useEffect(() => {
    const el = valuesRef.current;
    if (!el) return;
    const id = window.setTimeout(() => {
      el.innerHTML = katex.renderToString(fillValues(lesson, params, outputs), KATEX_OPTS);
    }, 80);
    return () => window.clearTimeout(id);
  }, [lesson, params, outputs]);

  return (
    <figure
      className={`eq rounded-xl border border-line bg-surface ${compact ? "p-2 text-sm" : "p-4"}`}
      role="group"
      aria-label={lesson.equation.spoken}
      dir="ltr"
    >
      <div ref={hostRef} className="overflow-x-auto py-1 text-center" dangerouslySetInnerHTML={{ __html: html }} />
      <div ref={valuesRef} className="mt-1 overflow-x-auto text-center text-ink-2" aria-live="off" />
      {!compact && <figcaption className="mt-2 text-center text-xs text-ink-2" dir="auto">{t("explain.drag")}</figcaption>}
    </figure>
  );
}

export function OutputReadouts({ lesson }: { lesson: Lesson }) {
  const outputs = useLessonStore((s) => s.outputs);
  return (
    <dl className="grid grid-cols-2 gap-2" aria-label={t("play.readouts")}>
      {lesson.outputs.map((o) => (
        <div key={o.id} className="rounded-lg bg-surface-2 px-3 py-2">
          <dt className="text-xs text-ink-2">{o.label}</dt>
          <dd className="font-display text-lg font-semibold" dir="ltr">
            <OutputValue v={outputs[o.id] * o.displayScale} decimals={o.decimals} unit={o.unit} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function OutputValue({ v, decimals, unit }: { v: number; decimals: number; unit: string }) {
  const tex = formatNumber(v, decimals);
  const plain = tex.includes("\\") ? (Number.isFinite(v) ? v.toExponential(2) : "∞") : tex;
  return (
    <span>
      {plain}
      {unit && <span className="ms-1 text-sm text-ink-2">{unit}</span>}
    </span>
  );
}

/**
 * KaTeX marks its visual HTML aria-hidden, which would hide our focusable
 * symbols from assistive tech. Un-hide the tree, then hide every glyph that
 * isn't on the path to a bound symbol. The group's aria-label reads the
 * whole equation; each bound symbol is a labelled slider or output.
 */
function exposeBoundTokens(host: HTMLElement) {
  const root = host.querySelector<HTMLElement>(".katex-html");
  if (!root) return;
  root.removeAttribute("aria-hidden");
  const walk = (el: Element) => {
    for (const child of Array.from(el.children)) {
      if (child.matches("[data-bind]")) {
        for (const g of Array.from(child.children)) g.setAttribute("aria-hidden", "true");
      } else if (child.querySelector("[data-bind]")) walk(child);
      else child.setAttribute("aria-hidden", "true");
    }
  };
  walk(root);
}
