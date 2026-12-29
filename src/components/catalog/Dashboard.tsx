"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { readProgress, streakDays, type Progress } from "@/lib/progress";
import { ProgressRing } from "./ExploreGrid";

export function Dashboard({ lessons }: { lessons: { id: string; title: string }[] }) {
  const [p, setP] = useState<Progress | null>(null);
  useEffect(() => {
    const load = () => setP(readProgress());
    load();
    window.addEventListener("nodal:progress", load);
    return () => window.removeEventListener("nodal:progress", load);
  }, []);
  if (!p) return <p className="mt-6 text-ink-2" role="status">Loading your progress…</p>;
  const done = lessons.filter((l) => p[l.id]?.completedAt).length;
  const cleared = Object.values(p).reduce((a, x) => a + (x.misconceptionsCleared ?? 0), 0);
  const stats = [
    { label: "Lessons completed", value: `${done} / ${lessons.length}` },
    { label: "Day streak", value: String(streakDays(p)) },
    { label: "Misconceptions cleared", value: String(cleared) },
  ];
  return (
    <>
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-surface p-4">
            <dt className="text-sm text-ink-2">{s.label}</dt>
            <dd className="font-display text-3xl font-extrabold" dir="ltr">{s.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-6 flex flex-col gap-2">
        {lessons.map((l) => (
          <li key={l.id}>
            <Link href={`/lesson/${l.id}`} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 hover:border-accent">
              <ProgressRing p={p[l.id]} />
              <span className="font-semibold">{l.title}</span>
              <span className="ms-auto text-xs text-ink-2">{p[l.id]?.completedAt ? `Check: ${p[l.id]?.checkFirstTry ?? 0}/3 first try` : p[l.id]?.predicted ? "In progress" : "Not started"}</span>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-8 rounded-2xl border border-dashed border-line p-5">
        <h2 className="font-display text-xl font-extrabold">Sync across devices and teacher packs</h2>
        <p className="mt-1 text-sm text-ink-2">
          Optional sign-in will let you keep this progress on several devices and let teachers bundle shared challenges under one class code.
          It isn&apos;t switched on in this build yet: everything above works without an account.
        </p>
      </section>
    </>
  );
}
