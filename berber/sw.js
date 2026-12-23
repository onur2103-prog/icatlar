const AD = 'berber-defterim-0df1894166', L = ['./', 'index.html', 'motor.js', 'kopru.js', 'uygulama.js', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(L.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(a => a.startsWith('berber-defterim-') && a !== AD).map(a => caches.delete(a)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(AD).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
