"use client";
import Link from "next/link";
import { useState } from "react";

interface Concept {
  id: string; title: string; grade: string; subject: string; slo: string; wave: number;
  status: string; lessonId?: string; prerequisites: string[];
}

const GRADES = ["8", "9", "10", "11", "12"];
const COL_W = 230;
const ROW_H = 64;
const SUBJECT_COLOR: Record<string, string> = {
  maths: "var(--accent)", physics: "var(--vector-vel)", chemistry: "var(--field-pos)", biology: "var(--exact)", "general-science": "var(--ink-2)",
};

export function ConceptMap({ concepts }: { concepts: Concept[] }) {
  const [showRoadmap, setShowRoadmap] = useState(true);
  const visible = concepts.filter((c) => showRoadmap || c.status === "built" || c.status === "verified");
  const pos = new Map<string, { x: number; y: number }>();
  for (const [gi, g] of GRADES.entries()) {
    visible.filter((c) => c.grade === g).forEach((c, i) => pos.set(c.id, { x: gi * COL_W + 8, y: 40 + i * ROW_H }));
  }
  const height = Math.max(...[...pos.values()].map((p) => p.y), 0) + ROW_H + 10;
  const live = concepts.filter((c) => c.status === "built" || c.status === "verified").length;

  return (
    <div className="mt-6">
      <label className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3">
        <input type="checkbox" checked={showRoadmap} onChange={(e) => setShowRoadmap(e.target.checked)} className="h-4 w-4" />
        Show planned and roadmap concepts ({concepts.length - live})
      </label>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface" tabIndex={0} aria-label="Concept map, scrolls sideways">
        <div className="relative" style={{ width: GRADES.length * COL_W + 16, height }}>
          {GRADES.map((g, i) => (
            <p key={g} className="absolute top-2 font-display font-extrabold" style={{ insetInlineStart: i * COL_W + 12 }}>Class {g}</p>
          ))}
          <svg className="pointer-events-none absolute inset-0" width={GRADES.length * COL_W + 16} height={height} aria-hidden="true">
            {visible.flatMap((c) =>
              c.prerequisites.filter((p) => pos.has(p)).map((p) => {
                const a = pos.get(p)!;
                const b = pos.get(c.id)!;
                const x1 = a.x + COL_W - 24, y1 = a.y + 24, x2 = b.x, y2 = b.y + 24;
                const back = x2 <= x1;
                const d = back ? `M${a.x + 100} ${a.y + 48} C ${a.x + 100} ${(a.y + b.y) / 2 + 40}, ${b.x + 100} ${(a.y + b.y) / 2}, ${b.x + 100} ${b.y}` : `M${x1} ${y1} C ${x1 + 40} ${y1}, ${x2 - 40} ${y2}, ${x2} ${y2}`;
                return <path key={`${p}-${c.id}`} d={d} fill="none" stroke="var(--line)" strokeWidth="2" />;
              }),
            )}
          </svg>
          {visible.map((c) => {
            const p = pos.get(c.id)!;
            const live = c.status === "built" || c.status === "verified";
            const card = (
              <>
                <span className="block truncate text-sm font-semibold">{c.title}</span>
                <span className="block text-[11px] text-ink-2" dir="ltr">{c.slo} · {live ? (c.status === "verified" ? "verified" : "playable") : c.status}</span>
              </>
            );
            const cls = `absolute block w-[206px] rounded-lg border-s-4 px-2 py-1.5 ${live ? "border border-line bg-bg shadow-lab hover:border-accent" : "border border-dashed border-line bg-surface opacity-80"}`;
            const style = { insetInlineStart: p.x, top: p.y, borderInlineStartColor: SUBJECT_COLOR[c.subject] };
            return live && c.lessonId ? (
              <Link key={c.id} href={`/lesson/${c.lessonId}`} className={cls} style={style}>{card}</Link>
            ) : (
              <div key={c.id} className={cls} style={style}>{card}</div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
