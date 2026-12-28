// Macht den Planer offline nutzbar und meldet fällige Erinnerungen.
// WICHTIG: Nach jeder Änderung an einer Datei die VERSION erhöhen,
// sonst behalten die Handys die alte Fassung.
const VERSION = 'v1';
const CACHE = 'geschenkeplaner-' + VERSION;
const DATEIEN = ['./', 'index.html', 'style.css', 'app.js', 'ideen.js', 'manifest.webmanifest', 'figtree.woff2', 'gabarito.woff2', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' }))))
));

self.addEventListener('activate', e => e.waitUntil((async () => {
  // Nur eigene alte Speicher löschen, andere Projekte teilen sich dieselbe github.io-Adresse.
  for (const k of await caches.keys()) if (k.startsWith('geschenkeplaner-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => { if (e.data === 'aktualisieren') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const da = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html'));
    return da || fetch(e.request);
  })());
});

/* Erinnerungen im Hintergrund (nur installierte App in Chrome auf Android) */
const db = () => new Promise((ok, no) => {
  const r = indexedDB.open('geschenkeplaner', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('eintraege', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const frage = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

async function pruefen() {
  const d = await db(), lager = m => d.transaction('eintraege', m).objectStore('eintraege');
  try {
    const plan = await frage(lager('readonly').get('erinnerungen')), alt = (await frage(lager('readonly').get('gemeldet')))?.schluessel || [];
    const j = new Date(), heute = `${j.getFullYear()}-${String(j.getMonth() + 1).padStart(2, '0')}-${String(j.getDate()).padStart(2, '0')}`;
    const key = x => `${x.id}/${x.datum}/${x.tage}`;
    // Verpasste Erinnerungen werden nachgeholt, solange der Anlass noch bevorsteht.
    const faellig = (plan?.liste || []).filter(x => x.am <= heute && x.datum >= heute && !(x.personen.length && !x.offen.length) && !alt.includes(key(x)));
    const proAnlass = new Map(faellig.map(x => [x.id + x.datum, x]));
    for (const x of proAnlass.values()) {
      const [y, m, t] = x.datum.split('-').map(Number), n = Math.round((new Date(y, m - 1, t) - new Date(j.getFullYear(), j.getMonth(), j.getDate())) / 864e5);
      await self.registration.showNotification(x.anlass, {
        body: (n === 0 ? 'Heute' : n === 1 ? 'Morgen' : `In ${n} Tagen`) + (x.offen.length ? ', noch offen: ' + x.offen.join(', ') : ''),
        icon: 'icon-192.png', tag: x.id + x.datum, lang: 'de'
      });
    }
    if (faellig.length) await frage(lager('readwrite').put({ id: 'gemeldet', kind: 'meta', schluessel: [...alt, ...faellig.map(key)].slice(-300) }));
  } finally { d.close(); }
}
self.addEventListener('periodicsync', e => { if (e.tag === 'erinnerungen') e.waitUntil(pruefen()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const offen = (await self.clients.matchAll({ type: 'window' }))[0];
    return offen ? offen.focus() : self.clients.openWindow('./');
  })());
});
