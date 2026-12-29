// Network first, so new alerts and app updates show at once; the saved copy is used offline.
const CACHE = 'exam-prep';
const TAILWIND = new Request('https://cdn.tailwindcss.com/3.4.16', { mode: 'no-cors' });

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(['./', 'quant.js', 'english.js', 'patterns.js', 'papers/repeats.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']);
  await c.put(TAILWIND, await fetch(TAILWIND));
})));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') {
        const copy = r.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
      }
      return r;
    } catch (err) {
      const saved = await caches.match(e.request);
      if (saved) return saved;
      throw err;
    }
  })());
});
