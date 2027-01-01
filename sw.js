// Keeps a full copy of the games on the iPad, so they open without Wi-Fi. VERSION is filled in by publish.py;
// when it changes, the iPad fetches everything again the next time it is online, then the pages reload by themselves.
const VERSION = '3f804cfa7c79';
const PREFIX = 'baby-play-', CACHE = PREFIX + VERSION; // other sites on the same address have caches too: only touch ours
const FILES = ['./', 'index.html', 'phone.html', 'music.html', 'typing.html', 'offline.js', 'bark.wav'];
const clean = url => { const u = new URL(url, self.registration.scope); u.search = ''; u.hash = ''; return u.href; };

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map(async f => {
    const res = await fetch(`${clean(f)}?v=${VERSION}`, { cache: 'reload' });
    if (!res.ok) throw new Error(f + ' ' + res.status); // keep the old copy unless the new one is complete
    await cache.put(clean(f), res);
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const { method, url } = e.request;
  if (!['GET', 'HEAD'].includes(method) || !url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const hit = await (await caches.open(CACHE)).match(clean(url));
    if (!hit) return fetch(e.request);
    return method === 'HEAD' ? new Response(null, { headers: { etag: VERSION } }) : hit; // HEAD: the pages asking "is there a newer version?"
  })());
});
