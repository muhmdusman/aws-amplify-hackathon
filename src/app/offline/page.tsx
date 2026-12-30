/* eslint-disable @next/next/no-html-link-for-pages -- plain links on purpose: each one loads a whole page, which the service worker answers from its saved copy */
import type { Metadata } from "next";
import { TOURS } from "@content/tours";

export const metadata: Metadata = {
  title: "You're offline",
  robots: { index: false },
};

/**
 * Shown by the service worker when a page can't load and isn't saved on this
 * device. Plain links (not client navigation), so each one asks the service
 * worker for its saved copy.
 */
export default function OfflinePage() {
  return (
    <main id="main" className="paper min-h-[calc(100dvh-3.5rem)]">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="font-display text-4xl font-extrabold">You&apos;re offline</h1>
        <p className="mt-2 text-lg text-ink-2">This page isn&apos;t saved on this device, so it needs the internet. Lessons you saved for offline still open:</p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {TOURS.map((t, i) => (
            <li key={t.id}>
              <a href={`/learn/${t.slug}`} className="block rounded-xl border border-line bg-surface px-4 py-3 font-semibold hover:border-accent">
                <span className="me-1 text-ink-2" dir="ltr">
                  {i + 1}.
                </span>
                {t.title}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-ink-2">
          Not saved yet? When you are back online, open{" "}
          <a href="/learn" className="font-semibold text-accent underline underline-offset-2">
            All lessons
          </a>{" "}
          and choose <strong>Save lessons for offline</strong>.
        </p>
      </div>
    </main>
  );
}
