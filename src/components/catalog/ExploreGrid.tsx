"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { readProgress, type Progress } from "@/lib/progress";

export interface LessonCard {
  slug: string; title: string; summary: string; grade: string; subject: string;
  difficulty: 1 | 2 | 3; durationMin: number; status: string;
}

const GRADES = ["all", "8", "9", "10", "11", "12"];
const SUBJECTS = ["all", "maths", "physics", "chemistry", "biology", "general-science"];
const DIFF = ["", "Starter", "Core", "Stretch"];

/** Progress ring: 3 parts = predicted, challenge solved, check finished. */
export function ProgressRing({ p }: { p?: Progress[string] }) {
  const parts = [!!p?.predicted, !!p?.challengeDone, !!p?.completedAt].filter(Boolean).length;
  const c = 2 * Math.PI * 9;
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 -rotate-90" role="img" aria-label={`${parts} of 3 steps done`}>
      <circle cx="12" cy="12" r="9" fill="none" stroke="var(--line)" strokeWidth="3" />
      <circle cx="12" cy="12" r="9" fill="none" stroke="var(--success)" strokeWidth="3" strokeDasharray={`${(parts / 3) * c} ${c}`} strokeLinecap="round" />
    </svg>
  );
}

function Pills({ label, values, value, onChange, fmt }: { label: string; values: string[]; value: string; onChange: (v: string) => void; fmt: (v: string) => string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1">
      {values.map((v) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={`min-h-10 rounded-full px-4 text-sm font-semibold ${value === v ? "bg-accent text-accent-ink" : "border border-line bg-surface"}`}>
          {fmt(v)}
        </button>
      ))}
    </div>
  );
}

export function ExploreGrid({ lessons }: { lessons: LessonCard[] }) {
  const [grade, setGrade] = useState("all");
  const [subject, setSubject] = useState("all");
  const [progress, setProgress] = useState<Progress>({});
  useEffect(() => {
    const load = () => setProgress(readProgress());
    load();
    window.addEventListener("nodal:progress", load);
    return () => window.removeEventListener("nodal:progress", load);
  }, []);
  const shown = lessons.filter((l) => (grade === "all" || l.grade === grade) && (subject === "all" || l.subject === subject));
  return (
    <>
      <div className="mt-6 flex flex-col gap-3">
        <Pills label="Class" values={GRADES} value={grade} onChange={setGrade} fmt={(v) => (v === "all" ? "All classes" : `Class ${v}`)} />
        <Pills label="Subject" values={SUBJECTS} value={subject} onChange={setSubject} fmt={(v) => (v === "all" ? "All subjects" : v.replace("-", " "))} />
      </div>
      <p className="mt-4 text-sm text-ink-2" aria-live="polite">{shown.length} lessons</p>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((l) => (
          <li key={l.slug}>
            <Link href={`/lesson/${l.slug}`} className="flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-5 hover:border-accent">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-surface-2 px-2 py-0.5 font-semibold">Class {l.grade} · {l.subject.replace("-", " ")}</span>
                <ProgressRing p={progress[l.slug]} />
              </div>
              <span className="font-display text-xl font-extrabold leading-tight">{l.title}</span>
              <span className="text-sm text-ink-2">{l.summary}</span>
              <span className="mt-auto flex gap-2 pt-2 text-xs text-ink-2">
                <span>{DIFF[l.difficulty]}</span><span>·</span><span dir="ltr">{l.durationMin} min</span>
                <span>·</span><span>{l.status === "verified" ? "Verified" : "Playable, review in progress"}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-6 rounded-xl border border-dashed border-line p-6 text-center text-ink-2">No lessons for this class and subject yet. Try another filter, or see the concept map for what&apos;s planned.</p>}
    </>
  );
}
