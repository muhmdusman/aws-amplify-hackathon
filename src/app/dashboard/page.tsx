import type { Metadata } from "next";
import { Dashboard } from "@/components/catalog/Dashboard";
import { LESSONS } from "@/lessons/registry";

export const metadata: Metadata = { title: "My progress" };

export default function DashboardPage() {
  return (
    <main id="main" className="paper min-h-[calc(100dvh-3.5rem)]">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="font-display text-4xl font-extrabold">My progress</h1>
        <p className="mt-1 text-ink-2">Saved only in this browser. Nothing here is sent to a server.</p>
        <Dashboard lessons={LESSONS.map((l) => ({ id: l.id, title: l.title }))} />
      </div>
    </main>
  );
}
