/*
 * Nodal service worker. Lessons work without internet once a student saves
 * them ("Save lessons for offline" on /learn). Nothing is stored until then:
 * without a saved copy, a page that can't load shows /offline instead of the
 * browser's error.
 *
 * Caches
 *   nodal-shell-v1      the /offline page and its files (stored on install)
 *   nodal-pages         saved pages' HTML, keyed by path
 *   nodal-static-<id>   the JS, CSS and fonts of build <id> (file names are hashed)
 *   nodal-meta          { build, pages, savedAt } of the last complete save
 *
 * A save downloads every page listed in /offline-pages.json and every file
 * they use, including lazily loaded code such as the 3D view. After a save completes, older builds' files are deleted, so a
 * saved page and its files always come from the same build.
 */
const SHELL = "nodal-shell-v1";
const PAGES = "nodal-pages";
const META = "nodal-meta";
const STATIC = "nodal-static-";
const META_KEY = "/__nodal/meta";
const OFFLINE_URL = "/offline";
const ASSET = /\/_next\/static\/[\w\-./~%]+/g;
// Inside JS, the code that loads a lazy part of a page (the 3D view, for one) names its files as "static/chunks/....js".
const CHUNK = /["'`](static\/(?:chunks|media)\/[\w\-./~%]+)["'`]/g;
const FILE = /\.(js|css|woff2?|ttf|otf|png|jpe?g|gif|svg|webp|avif|ico|json|txt)$/;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const shell = await caches.open(SHELL);
      try {
        await savePage(shell, shell, OFFLINE_URL, new Set());
      } catch {
        // Offline at install: the browser's own error page is shown instead.
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith("nodal-shell-") && name !== SHELL) await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  const msg = event.data || {};
  if (msg.type === "save") event.waitUntil(saveAll(String(msg.build || "unknown"), Array.isArray(msg.extra) ? msg.extra : [], event.source, typeof msg.lang === "string" ? msg.lang : "en"));
  else if (msg.type === "remove") event.waitUntil(removeAll(event.source));
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // React Server Component data: left to the network. When it fails, Next.js
  // falls back to loading the whole page, which comes from the saved copy.
  if (req.headers.has("rsc") || url.searchParams.has("_rsc")) return;
  if (url.pathname.startsWith("/_next/static/")) event.respondWith(staticFile(req));
  else if (req.mode === "navigate") event.respondWith(page(req, url));
});

let meta; // the last complete save, read once per worker start
async function readMeta() {
  if (meta === undefined) {
    const res = await caches.match(META_KEY, { cacheName: META }); // doesn't create the cache
    meta = res ? await res.json() : null;
  }
  return meta;
}

/** Hashed build files: from any cache, else the network (kept when lessons are saved). */
async function staticFile(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  const m = await readMeta();
  if (m && res.ok && res.type === "basic") {
    const copy = res.clone();
    caches.open(STATIC + m.build).then((c) => c.put(req, copy));
  }
  return res;
}

/** Pages: the network first; the saved copy when the network fails or is very slow. */
async function page(req, url) {
  const m = await readMeta();
  const saved = m ? await caches.match(url.pathname, { cacheName: PAGES, ignoreSearch: true, ignoreVary: true }) : undefined;
  try {
    const net = fetch(req);
    if (!saved) return await net;
    return await Promise.race([net, new Promise((_, reject) => setTimeout(() => reject(new Error("slow")), 5000))]);
  } catch {
    if (saved) return saved;
    const offline = await caches.match(OFFLINE_URL, { cacheName: SHELL });
    return offline || Response.error();
  }
}

function assetPaths(text, base, js) {
  const out = new Set();
  for (const m of text.matchAll(ASSET)) if (FILE.test(m[0])) out.add(m[0]);
  if (js) for (const m of text.matchAll(CHUNK)) if (FILE.test(m[1])) out.add(`/_next/${m[1]}`);
  // CSS points at fonts with relative url(...) references.
  if (base)
    for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
      try {
        const u = new URL(m[1], base);
        if (u.origin === self.location.origin && u.pathname.startsWith("/_next/static/") && FILE.test(u.pathname)) out.add(u.pathname);
      } catch {
        // data: URLs and other references that aren't files
      }
    }
  return [...out];
}

async function saveAsset(cache, path, seen) {
  if (seen.has(path)) return;
  seen.add(path);
  let res = await caches.match(path);
  if (res) await cache.put(path, res.clone());
  else {
    res = await fetch(path, { credentials: "same-origin" });
    if (!res.ok) throw new Error(`${res.status} ${path}`);
    await cache.put(path, res.clone());
  }
  // Follow what a file loads in turn: fonts from CSS, lazy chunks from JS.
  if (path.endsWith(".css") || path.endsWith(".js")) {
    const text = await res.text();
    const next = path.endsWith(".css") ? assetPaths(text, new URL(path, self.location.origin)) : assetPaths(text, null, true);
    await Promise.all(next.map((p) => saveAsset(cache, p, seen)));
  }
}

async function savePage(pages, files, path, seen) {
  const res = await fetch(path, { cache: "reload", credentials: "same-origin" });
  if (!res.ok || res.type !== "basic" || res.redirected) throw new Error(`${res.status} ${path}`);
  const html = await res.clone().text();
  const todo = assetPaths(html);
  // A few at a time, so a phone on a slow connection isn't flooded.
  for (let i = 0; i < todo.length; i += 6) await Promise.all(todo.slice(i, i + 6).map((p) => saveAsset(files, p, seen)));
  await pages.put(path, res);
}

async function saveAll(build, extra, client, lang) {
  const tell = (m) => client && client.postMessage(m);
  try {
    const list = await (await fetch("/offline-pages.json", { cache: "reload" })).json();
    // English pages, plus the student's own language when it isn't English.
    const paths = [...list.pages, ...((list.byLang && list.byLang[lang]) || [])];
    const pages = await caches.open(PAGES);
    const files = await caches.open(STATIC + build);
    const seen = new Set();
    let done = 0;
    for (const path of paths) {
      await savePage(pages, files, path, seen);
      tell({ type: "progress", done: ++done, total: paths.length });
    }
    for (const path of extra) if (typeof path === "string" && path.startsWith("/_next/static/")) await saveAsset(files, path, seen).catch(() => {});
    // Complete: record it, then drop pages no longer listed and older builds' files.
    const record = { build, lang, pages: paths, savedAt: Date.now() };
    await (await caches.open(META)).put(META_KEY, new Response(JSON.stringify(record), { headers: { "Content-Type": "application/json" } }));
    meta = record;
    for (const req of await pages.keys()) if (!paths.includes(new URL(req.url).pathname)) await pages.delete(req);
    for (const name of await caches.keys()) if (name.startsWith(STATIC) && name !== STATIC + build) await caches.delete(name);
    tell({ type: "saved", build, count: paths.length });
  } catch (e) {
    // Part-way: the last complete save (if any) still works, with its own files.
    tell({ type: "failed", reason: String(e && e.message ? e.message : e) });
  }
}

async function removeAll(client) {
  for (const name of await caches.keys()) if (name === PAGES || name === META || name.startsWith(STATIC)) await caches.delete(name);
  meta = null;
  if (client) client.postMessage({ type: "removed" });
}
