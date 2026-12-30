"use client";
/**
 * Registers the service worker, refreshes saved lessons after the site is
 * updated, and says so when the device is offline.
 */
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useLang } from "@/i18n/LangProvider";
import { BUILD, readSaved, registerServiceWorker, saveForOffline } from "@/lib/offline";

function useOnline(): boolean {
  const subscribe = useCallback((cb: () => void) => {
    window.addEventListener("online", cb);
    window.addEventListener("offline", cb);
    return () => {
      window.removeEventListener("online", cb);
      window.removeEventListener("offline", cb);
    };
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
}

export function OfflineSupport() {
  const online = useOnline();
  const { lang, dict } = useLang();

  useEffect(() => {
    let stop = false;
    registerServiceWorker().then(async (reg) => {
      if (!reg || stop || !navigator.onLine) return;
      // Saved from an older version of the site: download this version in the background.
      const saved = await readSaved();
      if (saved && saved.build !== BUILD) await saveForOffline(lang);
    });
    return () => {
      stop = true;
    };
  }, [lang]);

  if (online) return null;
  return (
    <p role="status" className="pointer-events-none fixed inset-x-0 top-16 z-50 mx-auto w-fit rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-bg shadow-lab">
      {dict.offline.notice}
    </p>
  );
}
