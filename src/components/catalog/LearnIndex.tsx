"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CatalogItem } from "@/lessons/catalog";
import { readProgress, type Progress } from "@/lib/progress";
import { LessonArt } from "./LessonArt";

interface Unit {
  id: string;
  n: number;
  title: string;
}
interface Planned {
  id: string;
  title: string;
  unit: string;
  grades: string[];
}

const GRADES = ["8", "9", "10", "11", "12"];

export function done(p: Progress[string] | undefined, item: CatalogItem): number {
  if (!p) return 0;
  if (item.kind === "tour") return p.tourSteps ? Math.min(1, (p.tourStep ?? 0) / p.tourSteps) : 0;
  return [p.predicted, p.challengeDone, p.completedAt].filter(Boolean).length / 3;
}

export function Ring({ value, label }: { value: number; label: string }) {
  const c = 2 * Math.PI * 9;
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0 -rotate-90" role="img" aria-label={label}>
      <circle cx="12" cy="12" r="9" fill="none" stroke="var(--line)" strokeWidth="3" />
      <circle cx="12" cy="12" r="9" fill="none" stroke="var(--success)" strokeWidth="3" strokeDasharray={`${value * c} ${c}`} strokeLinecap="round" />
    </svg>
  );
}

export function StatusPill({ status }: { status: CatalogItem["status"] }) {
  return status === "verified" ? (
    <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success" title="Physics tested, and every step checked on a deployed copy of the site, on a computer and a phone">
      Fully checked
    </span>
  ) : (
    <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-ink-2" title="Physics tested and every step reviewed; the check on a deployed copy of the site is still to come">
      New: final review in progress
    </span>
  );
}

export function LessonCard({ item, progress, number }: { item: CatalogItem; progress?: Progress[string]; number?: number }) {
  const v = done(progress, item);
  return (
    <Link href={item.href} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface hover:border-accent focus-visible:border-accent">
      <div className="border-b border-line bg-bg px-3 pt-2">
        <LessonArt name={item.art} className="mx-auto h-20 w-full max-w-[220px]" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="font-display text-lg font-extrabold leading-tight">
            {number !== undefined && <span className="me-1 text-ink-2" dir="ltr">{number}.</span>}
            {item.title}
          </span>
          <Ring value={v} label={v >= 1 ? "Finished" : v > 0 ? "Started" : "Not started"} />
        </div>
        <p className="text-[15px] text-ink-2">{item.blurb}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2 text-xs text-ink-2">
          <span dir="ltr">Grade {item.grades.length > 1 ? `${item.grades[0]}–${item.grades.at(-1)}` : item.grades[0]}</span>
          <span aria-hidden="true">·</span>
          <span dir="ltr">{item.durationMin} min</span>
          <StatusPill status={item.status} />
        </div>
      </div>
    </Link>
  );
}

export function LearnIndex({ items, units, planned, startPath }: { items: CatalogItem[]; units: Unit[]; planned: Planned[]; startPath: string[] }) {
  const [grade, setGrade] = useState<string>("all");
  const [subject, setSubject] = useState<string>("all");
  const [q, setQ] = useState("");
  const [progress, setProgress] = useState<Progress>({});
  useEffect(() => {
    const load = () => setProgress(readProgress());
    load();
    window.addEventListener("nodal:progress", load);
    return () => window.removeEventListener("nodal:progress", load);
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter(
      (i) =>
        (grade === "all" || i.grades.includes(grade)) &&
        (subject === "all" || i.subject === subject) &&
        (!needle || [i.title, i.blurb, ...i.keywords].join(" ").toLowerCase().includes(needle)),
    );
  }, [items, grade, subject, q]);

  const start = startPath.map((id) => items.find((i) => i.id === id)!).filter(Boolean);
  const numbers = new Map(items.filter((i) => i.kind === "tour").map((i, k) => [i.id, k + 1]));
  const filtering = grade !== "all" || subject !== "all" || q.trim() !== "";

  return (
    <>
      <section aria-labelledby="start" className="mt-8 rounded-2xl border border-line bg-surface p-5">
        <h2 id="start" className="font-display text-2xl font-extrabold">
          Start here
        </h2>
        <p className="text-ink-2">New to physics? Follow this path. Each lesson takes under ten minutes.</p>
        <ol className="mt-4 flex flex-wrap items-center gap-2">
          {start.map((s, i) => (
            <li key={s.id} className="flex items-center gap-2">
              <Link href={s.href} className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 font-semibold hover:border-accent">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-grab text-xs font-extrabold text-grab-ink" dir="ltr">
                  {i + 1}
                </span>
                {s.title}
              </Link>
              {i < start.length - 1 && <span aria-hidden="true" className="text-ink-2">→</span>}
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-2">
          <div role="radiogroup" aria-label="Grade" className="flex flex-wrap gap-1">
            {["all", ...GRADES].map((g) => (
              <button key={g} type="button" role="radio" aria-checked={grade === g} onClick={() => setGrade(g)} className={`min-h-10 rounded-full px-4 text-sm font-semibold ${grade === g ? "bg-accent text-accent-ink" : "border border-line bg-surface"}`}>
                {g === "all" ? "All grades" : `Grade ${g}`}
              </button>
            ))}
          </div>
          <p className="text-xs text-ink-2">Grade 8 is about age 13 to 14; grade 12 is about 17 to 18.</p>
          <div role="radiogroup" aria-label="Subject" className="flex flex-wrap gap-1">
            {["all", "physics", "maths"].map((s) => (
              <button key={s} type="button" role="radio" aria-checked={subject === s} onClick={() => setSubject(s)} className={`min-h-10 rounded-full px-4 text-sm font-semibold ${subject === s ? "bg-accent text-accent-ink" : "border border-line bg-surface"}`}>
                {s === "all" ? "All subjects" : s === "maths" ? "Maths" : "Physics"}
              </button>
            ))}
          </div>
        </div>
        <label className="flex flex-col gap-1 text-sm font-semibold lg:w-80">
          Find a lesson
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “friction” or “pendulum”" className="min-h-11 rounded-xl border border-line bg-surface px-3 text-base font-normal" />
        </label>
      </div>
      <p className="mt-3 text-sm text-ink-2" aria-live="polite">
        {filtering ? `${filtered.length} lessons match` : `${items.length} lessons in ${units.length} units`}
      </p>

      {units.map((u) => {
        const list = filtered.filter((i) => i.unit === u.id);
        if (!list.length) return null;
        return (
          <section key={u.id} aria-labelledby={`unit-${u.id}`} className="mt-8">
            <h2 id={`unit-${u.id}`} className="flex items-baseline gap-3 font-display text-2xl font-extrabold">
              <span className="text-ink-2" dir="ltr">{String(u.n).padStart(2, "0")}</span> {u.title}
            </h2>
            {u.id === "advanced" && <p className="text-ink-2">The original Nodal experiments, for Grades 11–12. They start with a puzzle and expect some algebra.</p>}
            <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((i) => (
                <li key={i.id}>
                  <LessonCard item={i} progress={progress[i.id]} number={numbers.get(i.id)} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {filtered.length === 0 && <p className="mt-8 rounded-2xl border border-dashed border-line p-6 text-center text-ink-2">No lessons match. Try another class, or clear the search.</p>}

      <section id="coming-next" aria-labelledby="next" className="mt-12">
        <h2 id="next" className="font-display text-2xl font-extrabold">
          Coming next
        </h2>
        <p className="text-ink-2">Not built yet. Listed so you can see exactly what exists today.</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {planned.map((c) => (
            <li key={c.id} className="rounded-full border border-dashed border-line px-3 py-1 text-sm text-ink-2">
              {c.title} <span dir="ltr">· Grade {c.grades.join("–")}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
