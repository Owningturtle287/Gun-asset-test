// The build injects an inventory and content digest. Development does not
// register this worker so stale resources cannot mask live edits.
const VERSION = /* @BUILD_VERSION@ */ 'development';
const PRECACHE = /* @PRECACHE@ */ [];
const SCOPE = self.registration.scope;
const PREFIX = 'asset-lighting-' + SCOPE + '-';
const CACHE = PREFIX + VERSION;
const shell = new URL('index.html', SCOPE).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(PRECACHE.map((path) =>
      new Request(new URL(path, SCOPE), { cache: 'reload' })));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
  if (request.mode === 'navigate') {
    // Serve the coherent installed release until its replacement activates.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(shell)) || fetch(request);
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(request)) || fetch(request);
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING' && event.source?.url?.startsWith(SCOPE)) {
    event.waitUntil(self.skipWaiting());
  }
});
