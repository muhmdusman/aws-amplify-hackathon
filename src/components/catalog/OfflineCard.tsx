"use client";
/** "Save lessons for offline": downloads every guided tour so it plays with no internet. */
import { useCallback, useEffect, useState } from "react";
import { fill } from "@/i18n";
import { useLang } from "@/i18n/LangProvider";
import { BUILD, offlineSupported, readSaved, removeOffline, saveForOffline, storageUsed, type SavedCopy } from "@/lib/offline";

type State = { kind: "unknown" } | { kind: "unsupported" } | { kind: "none" } | { kind: "saving"; done: number; total: number } | { kind: "saved"; copy: SavedCopy; bytes: number | null } | { kind: "failed" };

const mb = (b: number) => `${(b / 1e6).toFixed(b < 1e7 ? 1 : 0)} MB`;

export function OfflineCard({ lessons }: { lessons: number }) {
  const [state, setState] = useState<State>({ kind: "unknown" });
  const { lang, dict } = useLang();
  const d = dict.offline;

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
    const ok = await saveForOffline(lang, (done, total) => setState({ kind: "saving", done, total }));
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
            {d.title}
          </h2>
          <p className="text-sm text-ink-2" aria-live="polite">
            {state.kind === "none" && fill(d.none, { n: lessons })}
            {saving && (state.total ? fill(d.saving, { done: state.done, total: state.total }) : d.preparing)}
            {state.kind === "saved" && (
              <>
                {fill(state.copy.build !== BUILD ? d.updating : d.saved, { n: state.copy.pages.filter((p) => /^\/learn\/[^/]+$/.test(p)).length })}
                {state.bytes !== null && <> {fill(d.uses, { size: mb(state.bytes) })}</>}
              </>
            )}
            {state.kind === "failed" && d.failed}
          </p>
          {saving && <progress className="mt-1.5 h-1.5 w-full accent-accent" max={state.total || 1} value={state.done} aria-label={d.progress} />}
        </div>
      </div>
      {state.kind === "saved" ? (
        <button type="button" onClick={remove} className="min-h-11 shrink-0 self-start rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2 sm:self-auto">
          {d.remove}
        </button>
      ) : (
        <button type="button" onClick={save} disabled={saving} className="min-h-11 shrink-0 self-start rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink hover:opacity-90 disabled:opacity-60 sm:self-auto">
          {saving ? d.savingButton : state.kind === "failed" ? d.retry : d.save}
        </button>
      )}
    </section>
  );
}
