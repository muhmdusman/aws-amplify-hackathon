import Link from "next/link";

/** Unknown addresses. (The header lives in each language's layout, so this page links home itself.) */
export default function NotFound() {
  return (
    <main id="main" className="paper grid min-h-dvh place-items-center px-4">
      <div className="max-w-md text-center">
        <p className="font-display text-6xl font-extrabold text-ink-2">404</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">This page doesn&apos;t exist</h1>
        <p className="mt-2 text-ink-2">The link may be old or mistyped.</p>
        <p className="mt-6 flex justify-center gap-4 font-semibold">
          <Link href="/learn" className="rounded-xl bg-accent px-5 py-2.5 text-accent-ink">
            All lessons
          </Link>
          <Link href="/" className="rounded-xl border border-line px-5 py-2.5">
            Home
          </Link>
        </p>
      </div>
    </main>
  );
}
