// Hält alle Dateien der Spielesammlung offline bereit.
// Neue Version: Dateien austauschen und VERSION ändern – die App lädt sie beim nächsten Start mit Internet.
const VERSION='spiele-70d222b2';
const FILES=['apps/jeopardy/index.html', 'apps/wwm/index.html', 'fonts/atkinson-400.woff2', 'fonts/atkinson-700.woff2', 'fonts/barlow-400.woff2', 'fonts/barlow-500.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-700.woff2', 'fonts/barlow-condensed-500.woff2', 'fonts/barlow-condensed-600.woff2', 'fonts/barlow-condensed-700.woff2', 'fonts/barlow-condensed-800.woff2', 'icons/app-180.png', 'icons/app-512.png', './', 'manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('spiele-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('./'):undefined)))});
