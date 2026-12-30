/**
 * Saving lessons for use without internet. The service worker (public/sw.js)
 * does the downloading; this file talks to it and reads what it saved.
 */

/** This build's id, so a saved copy from an older version of the site can be refreshed. */
export const BUILD = process.env.NODAL_BUILD || "dev";

/** Pages a student needs offline: every guided tour plus the pages around them. */
export function offlinePages(tourSlugs: string[]): string[] {
  return ["/", "/learn", "/dashboard", "/search", "/about", ...tourSlugs.map((s) => `/learn/${s}`)];
}

export interface SavedCopy {
  build: string;
  /** The language saved besides English. */
  lang?: string;
  pages: string[];
  savedAt: number;
}

export const offlineSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "caches" in window && window.isSecureContext;

/** The last complete save on this device, or null. */
export async function readSaved(): Promise<SavedCopy | null> {
  if (!offlineSupported()) return null;
  try {
    const res = await caches.match("/__nodal/meta", { cacheName: "nodal-meta" }); // doesn't create the cache
    return res ? ((await res.json()) as SavedCopy) : null;
  } catch {
    return null;
  }
}

/** Bytes this site stores on the device (saved lessons and everything else), if the browser says. */
export async function storageUsed(): Promise<number | null> {
  try {
    const e = await navigator.storage?.estimate?.();
    return typeof e?.usage === "number" ? e.usage : null;
  } catch {
    return null;
  }
}

export function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!offlineSupported() || process.env.NODE_ENV !== "production") return Promise.resolve(null);
  return navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => null);
}

type Reply = { type: "progress"; done: number; total: number } | { type: "saved" } | { type: "failed"; reason: string } | { type: "removed" };

async function talk(message: object, onProgress?: (done: number, total: number) => void): Promise<Reply> {
  await registerServiceWorker();
  const reg = await navigator.serviceWorker.ready;
  const worker = reg.active;
  if (!worker) return { type: "failed", reason: "no service worker" };
  return new Promise((resolve) => {
    const onMessage = (e: MessageEvent<Reply>) => {
      if (e.data?.type === "progress") onProgress?.(e.data.done, e.data.total);
      else if (e.data?.type === "saved" || e.data?.type === "failed" || e.data?.type === "removed") {
        navigator.serviceWorker.removeEventListener("message", onMessage);
        resolve(e.data);
      }
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    worker.postMessage(message);
  });
}

/**
 * Saves every lesson on this device. The service worker follows each page's
 * files, including code loaded later (the 3D view); files this page has
 * already loaded are sent along too.
 */
export async function saveForOffline(lang: string, onProgress?: (done: number, total: number) => void): Promise<boolean> {
  const extra = performance
    .getEntriesByType("resource")
    .map((e) => new URL(e.name))
    .filter((u) => u.origin === window.location.origin && u.pathname.startsWith("/_next/static/"))
    .map((u) => u.pathname);
  const reply = await talk({ type: "save", build: BUILD, extra, lang }, onProgress);
  window.dispatchEvent(new Event("nodal:offline"));
  return reply.type === "saved";
}

export async function removeOffline(): Promise<void> {
  await talk({ type: "remove" });
  window.dispatchEvent(new Event("nodal:offline"));
}
