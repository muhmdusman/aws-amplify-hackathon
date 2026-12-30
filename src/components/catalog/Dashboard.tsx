"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CatalogItem } from "@/lessons/catalog";
import { readProgress, streakDays, type Progress } from "@/lib/progress";
import { done, Ring } from "./LearnIndex";

export function Dashboard({ items }: { items: CatalogItem[] }) {
  const [p, setP] = useState<Progress | null>(null);
  useEffect(() => {
    const load = () => setP(readProgress());
    load();
    window.addEventListener("nodal:progress", load);
    return () => window.removeEventListener("nodal:progress", load);
  }, []);
  if (!p) return <p className="mt-6 text-ink-2" role="status">Loading your progress…</p>;
  const finished = items.filter((i) => done(p[i.id], i) >= 1).length;
  const started = items.filter((i) => done(p[i.id], i) > 0).length;
  const stats = [
    { label: "Lessons finished", value: `${finished} / ${items.length}` },
    { label: "Lessons started", value: String(started) },
    { label: "Day streak", value: String(streakDays(p)) },
  ];
  const next = items.find((i) => i.kind === "tour" && done(p[i.id], i) < 1);
  return (
    <>
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-surface p-4">
            <dt className="text-sm text-ink-2">{s.label}</dt>
            <dd className="font-display text-3xl font-extrabold" dir="ltr">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
      {next && (
        <p className="mt-6">
          <Link href={next.href} className="inline-flex min-h-12 items-center rounded-xl bg-accent px-5 font-semibold text-accent-ink">
            Continue: {next.title}
          </Link>
        </p>
      )}
      <ul className="mt-6 flex flex-col gap-2">
        {items.map((i) => {
          const v = done(p[i.id], i);
          return (
            <li key={i.id}>
              <Link href={i.href} prefetch={false} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 hover:border-accent">
                <Ring value={v} label={v >= 1 ? "Finished" : v > 0 ? "Started" : "Not started"} />
                <span className="font-semibold">{i.title}</span>
                <span className="ms-auto shrink-0 text-xs text-ink-2">{v >= 1 ? "Finished" : v > 0 ? "In progress" : i.unitTitle}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <section className="mt-8 rounded-2xl border border-dashed border-line p-5">
        <h2 className="font-display text-xl font-extrabold">Sync across devices and teacher packs</h2>
        <p className="mt-1 text-sm text-ink-2">
          Optional sign-in will let you keep this progress on several devices, and let teachers bundle shared challenges under one class code. It isn&apos;t switched on in this
          build yet. Everything above works without an account.
        </p>
      </section>
    </>
  );
}
