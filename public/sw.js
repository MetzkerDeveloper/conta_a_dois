/* Service worker: public assets only. No financial pages, RSC, API or mutations. */
// Version must change when the worker or precached public assets change.
const CACHE = 'contas-a-dois-pwa-v1';
const PUBLIC = ['/pwa/offline.html','/pwa/icon-192.png','/pwa/icon-512.png','/pwa/maskable-512.png','/pwa/apple-touch-icon.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PUBLIC.map(path => new Request(path, {credentials:'omit',cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('contas-a-dois-pwa-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req, {cache:'no-store'}).catch(async () => (await caches.match('/pwa/offline.html',{cacheName:CACHE})) || Response.error()));
    return;
  }
  // Deliberately exclude RSC requests, query strings and every private route.
  if (url.search || req.headers.has('rsc') || req.headers.has('authorization')) return;
  if (PUBLIC.includes(url.pathname)) {
    event.respondWith(caches.match(url.pathname,{cacheName:CACHE}).then(hit => hit || fetch(req)));
  }
  // Next static assets use normal HTTP caching, not persistent SW cache.
});
