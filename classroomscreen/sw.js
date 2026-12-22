// Hält alle Dateien der App offline bereit.
// Neue Version: Dateien austauschen und VERSION ändern – die App lädt sie beim nächsten Start mit Internet.
const VERSION='unterricht-3cac8afa';
const FILES=['fonts/atkinson-400.woff2', 'fonts/atkinson-700.woff2', 'icons/app-180.png', 'icons/app-512.png', 'icons/auftrag.png', 'icons/ausblick.png', 'icons/danach.png', 'icons/einzel.png', 'icons/erledigt.png', 'icons/gruppe.png', 'icons/hand.png', 'icons/logo.png', 'icons/p-auswerten.png', 'icons/p-einstieg.png', 'icons/p-hypothese.png', 'icons/p-untersuchen.png', 'icons/p-vermuten.png', 'icons/partner.png', 'icons/plenum.png', 'icons/sicherung.png', 'icons/still.png', 'icons/wissen.png', './', 'lib/pdf.min.js', 'lib/pdf.worker.min.js', 'manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('./'):undefined)))});
