const CACHE_NAME = 'arogyaassist-v3';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(['./', '/',
          './models/vosk-model-small-en-us-0.15.tar.gz',
          './models/vosk-model-small-hi-in-0.22.tar.gz',
          './models/vosk-model-small-ta-in-0.22.tar.gz',
          './models/vosk-model-small-te-in-0.22.tar.gz',
          './models/vosk-model-small-kn-in-0.22.tar.gz',
          './models/vosk-model-small-bn-in-0.22.tar.gz'
        ]);
        const cdn = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        const res = await fetch(new Request(cdn, { mode: 'no-cors' }));
        await cache.put(cdn, res);
        const voskCdn = 'https://cdn.jsdelivr.net/npm/vosk-browser@0.0.5/dist/vosk.js';
        const vres = await fetch(new Request(voskCdn, { mode: 'no-cors' }));
        await cache.put(voskCdn, vres);
      } catch (e) {
      }
      self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') {
          return caches.match(req.url)
            .then((r) => r || caches.match('./') || caches.match('/'))
            .then((r) => r || new Response('<!doctype html><html><body><h1>Offline</h1><p>The app shell is not cached yet. Please go online once.</p></body></html>', { headers: { 'Content-Type': 'text/html' } }));
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      });
    })
  );
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'CACHE_URLS') {
    const urls = Array.isArray(data.payload) ? data.payload : [];
    urls.forEach((url) => {
      const isExternal = /^https?:\/\//i.test(url);
      const opts = isExternal ? { mode: 'no-cors' } : {};
      fetch(new Request(url, opts))
        .then((res) => caches.open(CACHE_NAME).then((c) => c.put(url, res)))
        .catch(() => void 0);
    });
  }
}
)
