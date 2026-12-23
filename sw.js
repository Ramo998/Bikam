// Keeps Bikam's own files on the phone, so it opens without internet. The car photos are put in their own store by app.js.
const APP = 'bikam-app-2026-12-23-7f5a33';
const FILES = ["./", "index.html", "style.css", "engine.js", "app.js", "photos.json", "manifest.webmanifest", "readex-latin.woff2", "readex-arabic.woff2", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('bikam-app-') && k !== APP).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const photo = /\/photos\/(cars|brands)\//.test(u.pathname);
  e.respondWith((async () => {
    if (!photo) return (await (await caches.open(APP)).match(e.request, { ignoreSearch: true })) || fetch(e.request);
    for (const k of await caches.keys()) if (k.startsWith('bikam-photos-')) { const hit = await (await caches.open(k)).match(u.href); if (hit) return hit; }
    return new Response('', { status: 404 });
  })());
});
