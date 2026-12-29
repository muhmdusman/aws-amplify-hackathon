"use client";
import { useId } from "react";
import type { Control, Lesson } from "@/lib/schema/lesson";
import { fromUnit, nudge, toUnit } from "@/lib/equation";
import { t } from "@/lib/i18n";
import { useLessonStore, useLessonStoreApi } from "@/lessons/store";

export function Controls({ lesson }: { lesson: Lesson }) {
  return (
    <div className="flex flex-col gap-3">
      {lesson.controls.map((c) => (
        <ControlRow key={c.id} control={c} />
      ))}
    </div>
  );
}

function ControlRow({ control: c }: { control: Control }) {
  const api = useLessonStoreApi();
  const value = useLessonStore((s) => s.params[c.id]);
  const active = useLessonStore((s) => s.active === c.id);
  const id = useId();
  const unsafe = value < c.safeRange[0] || value > c.safeRange[1];
  const commit = (e: { currentTarget: HTMLElement }) =>
    e.currentTarget.dispatchEvent(new CustomEvent("nodal:commit", { bubbles: true }));

  if (c.kind === "choice") {
    return (
      <fieldset className={`rounded-lg border p-2 ${active ? "border-accent" : "border-line"}`}>
        <legend className="px-1 text-sm font-semibold">{c.label}</legend>
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={c.label}>
          {c.options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={value === o.value}
              onClick={(e) => {
                api.getState().setParam(c.id, o.value);
                commit(e);
              }}
              className={`min-h-10 flex-1 rounded-md px-3 text-sm ${
                value === o.value ? "bg-accent text-accent-ink" : "bg-surface-2 text-ink hover:bg-line"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        {unsafe && <p className="mt-1 text-xs text-warn">{t("control.outside")}</p>}
      </fieldset>
    );
  }

  const u = toUnit(c, value);
  return (
    <div className={`rounded-lg border p-2 ${active ? "border-accent" : "border-line"}`}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {c.label}
        </label>
        <output htmlFor={id} className="font-display text-base font-semibold" dir="ltr">
          {value.toFixed(c.decimals)}
          {c.unit && <span className="ms-1 text-xs text-ink-2">{c.unit}</span>}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="lab-range"
        min={0}
        max={1000}
        step={1}
        value={Math.round(u * 1000)}
        style={{ ["--fill" as string]: `${u * 100}%` }}
        aria-valuetext={`${value.toFixed(c.decimals)} ${c.unit}`.trim()}
        aria-describedby={`${id}-d`}
        onChange={(e) => api.getState().setParam(c.id, fromUnit(c, Number(e.target.value) / 1000))}
        onKeyDown={(e) => {
          const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 1, PageDown: -1 }[e.key];
          if (dir === undefined) return;
          e.preventDefault();
          api.getState().setParam(c.id, nudge(c, value, dir, e.key.startsWith("Page")));
        }}
        onPointerUp={commit}
        onKeyUp={commit}
      />
      <p id={`${id}-d`} className="text-xs text-ink-2">
        {c.description}
      </p>
      {unsafe && <p className="mt-1 text-xs text-warn">{t("control.outside")}</p>}
    </div>
  );
}
