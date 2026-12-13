/// <reference lib="webworker" />
/**
 * Hand-written service worker: precache everything at install, serve
 * cache-first, drop old caches on activate. scripts/build.ts replaces the two
 * placeholder literals with the asset list and a content hash.
 */
const sw = self as unknown as ServiceWorkerGlobalScope;

const PRECACHE: string[] = "__PRECACHE__" as unknown as string[];
const VERSION = '__VERSION__';
const CACHE = `chalkline-${VERSION}`;

sw.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => sw.skipWaiting()),
  );
});

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('chalkline-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => sw.clients.claim()),
  );
});

sw.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== sw.location.origin) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const shell = await cache.match('./index.html');
        if (shell) return shell;
      }
      try {
        const res = await fetch(req);
        if (res.ok && res.type === 'basic') void cache.put(req, res.clone());
        return res;
      } catch {
        return (await cache.match('./index.html')) ?? Response.error();
      }
    })(),
  );
});

