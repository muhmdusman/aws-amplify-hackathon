"use client";
/** "Save lessons for offline": downloads every guided tour so it plays with no internet. */
import { useCallback, useEffect, useState } from "react";
import { BUILD, offlineSupported, readSaved, removeOffline, saveForOffline, storageUsed, type SavedCopy } from "@/lib/offline";

type State = { kind: "unknown" } | { kind: "unsupported" } | { kind: "none" } | { kind: "saving"; done: number; total: number } | { kind: "saved"; copy: SavedCopy; bytes: number | null } | { kind: "failed" };

const mb = (b: number) => `${(b / 1e6).toFixed(b < 1e7 ? 1 : 0)} MB`;

export function OfflineCard({ lessons }: { lessons: number }) {
  const [state, setState] = useState<State>({ kind: "unknown" });

  const refresh = useCallback(async () => {
    if (!offlineSupported()) return setState({ kind: "unsupported" });
    const copy = await readSaved();
    setState(copy ? { kind: "saved", copy, bytes: await storageUsed() } : { kind: "none" });
  }, []);

  useEffect(() => {
    // Reads what this device has saved (browser storage), so it runs after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from browser storage, an outside source
    refresh();
    window.addEventListener("nodal:offline", refresh);
    return () => window.removeEventListener("nodal:offline", refresh);
  }, [refresh]);

  const save = async () => {
    setState({ kind: "saving", done: 0, total: 0 });
    const ok = await saveForOffline((done, total) => setState({ kind: "saving", done, total }));
    if (ok) await refresh();
    else setState({ kind: "failed" });
  };

  const remove = async () => {
    await removeOffline();
    await refresh();
  };

  if (state.kind === "unknown" || state.kind === "unsupported") return null;
  const saving = state.kind === "saving";
  return (
    <section aria-labelledby="offline-title" className="mt-5 flex max-w-2xl flex-col gap-3 rounded-2xl border border-line bg-surface px-4 py-3 sm:flex-row sm:items-center sm:gap-4" data-testid="offline-card">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <svg viewBox="0 0 24 24" className="mt-0.5 h-7 w-7 shrink-0 text-accent" aria-hidden="true">
          <path d="M12 3v11m0 0-4-4m4 4 4-4M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="min-w-0 flex-1">
          <h2 id="offline-title" className="font-semibold">
            Use Nodal without internet
          </h2>
          <p className="text-sm text-ink-2" aria-live="polite">
            {state.kind === "none" && <>Save all {lessons} lessons on this device. They open and play even with no connection.</>}
            {saving && (state.total ? <>Saving… {state.done} of {state.total} pages</> : <>Getting ready to save…</>)}
            {state.kind === "saved" && (
              <>
                Saved on this device{state.copy.build !== BUILD ? " (updating to the newest version when online)" : ""}. {state.copy.pages.filter((p) => p.startsWith("/learn/")).length} lessons work offline.
                {state.bytes !== null && <> Uses about {mb(state.bytes)}.</>}
              </>
            )}
            {state.kind === "failed" && <>Saving stopped before the end, maybe because the connection dropped. Try again when you are online.</>}
          </p>
          {saving && <progress className="mt-1.5 h-1.5 w-full accent-accent" max={state.total || 1} value={state.done} aria-label="Saving lessons" />}
        </div>
      </div>
      {state.kind === "saved" ? (
        <button type="button" onClick={remove} className="min-h-11 shrink-0 self-start rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2 sm:self-auto">
          Remove saved lessons
        </button>
      ) : (
        <button type="button" onClick={save} disabled={saving} className="min-h-11 shrink-0 self-start rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink hover:opacity-90 disabled:opacity-60 sm:self-auto">
          {saving ? "Saving…" : state.kind === "failed" ? "Try again" : "Save lessons for offline"}
        </button>
      )}
    </section>
  );
}
