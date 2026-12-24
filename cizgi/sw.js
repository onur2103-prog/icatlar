// Uygulama dosyaları önbellekten; bölüm listeleri önce internetten, olmazsa saklanandan. Site klasörü dışına karışmaz.
const AD = "cizgi-dunyasi-145f4783f8", VERI = "cizgi-dunyasi-veri", L = ["./", "DancingScript.ttf", "diziler.js", "ikon-180.png", "ikon-192.png", "ikon-512.png", "index.html", "kopru.js", "manifest.webmanifest", "tohum.js", "uygulama.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(AD).then(c => c.addAll(L.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(a => a.startsWith("cizgi-dunyasi-") && a !== AD && a !== VERI).map(a => caches.delete(a)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  if (e.request.url.includes("/veri/")) return e.respondWith((async () => {
    const c = await caches.open(VERI), v = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    const eski = await c.match(e.request); if (!eski) return v;
    return Promise.race([v.catch(() => eski), new Promise(t => setTimeout(() => t(eski), 3000))]);
  })());
  e.respondWith(caches.open(AD).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
