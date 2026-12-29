"use client";
import Fuse from "fuse.js";
import Link from "next/link";
import { useMemo, useState } from "react";

export interface SearchItem { id: string; href: string; title: string; grade: string; subject: string; live: boolean; text: string }

export function SearchBox({ items }: { items: SearchItem[] }) {
  const [q, setQ] = useState("");
  const fuse = useMemo(() => new Fuse(items, { keys: [{ name: "title", weight: 2 }, "text", "subject", "grade"], threshold: 0.38, ignoreLocation: true }), [items]);
  const results = q.trim() ? fuse.search(q.trim()).map((r) => r.item).slice(0, 20) : items.filter((i) => i.live);
  return (
    <div className="mt-4">
      <label htmlFor="q" className="sr-only">Search concepts, formulas, classes or SLO codes</label>
      <input id="q" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “derivative”, “range”, “P-11-B-05” or “class 12”"
        className="min-h-12 w-full rounded-xl border border-line bg-surface px-4 text-lg" autoComplete="off" />
      <ul className="mt-4 flex flex-col gap-2" aria-live="polite">
        {results.map((r) => (
          <li key={r.id}>
            <Link href={r.href} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 hover:border-accent">
              <span className="font-semibold">{r.title}</span>
              <span className="shrink-0 text-xs text-ink-2">Class {r.grade} · {r.live ? "playable" : "planned"}</span>
            </Link>
          </li>
        ))}
        {results.length === 0 && <li className="rounded-xl border border-dashed border-line p-4 text-ink-2">Nothing matches “{q}”. Try a shorter word or a curriculum code.</li>}
      </ul>
    </div>
  );
}
