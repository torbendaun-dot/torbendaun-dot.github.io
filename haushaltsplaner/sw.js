// Hält die Programmdateien offline bereit. Eure Daten verwaltet Firebase selbst.
// WICHTIG: Nach jeder Änderung an einer Datei die VERSION erhöhen (Ausnahme: config.js).
const VERSION = 'v2';
const CACHE = 'haushalt-' + VERSION;
const DATEIEN = ['./', 'index.html', 'style.css', 'app.js', 'daten.js', 'logik.js', 'einkauf.js', 'config.js', 'firebase.js', 'schrift.woff2', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('haushalt-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'aktualisieren') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), da = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html'));
    if (e.request.url.endsWith('/config.js')) { // eingetragene Firebase-Werte sofort übernehmen, offline die letzte Fassung
      const netz = fetch(e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(e.request, r.clone()); return r.ok ? r : da || r; }).catch(() => da || Response.error());
      return da ? Promise.race([netz, new Promise(r => setTimeout(() => r(da.clone()), 2500))]) : netz;
    }
    return da || fetch(e.request);
  })());
});
