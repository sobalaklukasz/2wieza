'use strict';
/* Magazyn plików gry w telefonie. Zajmuje się tylko adresami ze skrótem treści (?v= i 8 znaków, robi je wersje.py); strona index.html, zapisy i cała reszta idą prosto do sieci.
   Plik trafia do magazynu tylko wtedy, gdy jego treść zgadza się ze skrótem, więc stary plik, który serwer dał zaraz po publikacji, nie zostanie w telefonie na zawsze.
   Gdyby trzeba było go wyłączyć: opublikować zamiast tego pliku te dwie linie (samo unregister() zostawia w telefonach cały magazyn, 12 MB) i w tym samym wydaniu usunąć oba wywołania magazyn() (gra.js, krainy.js):
     self.addEventListener('install', () => self.skipWaiting());
     self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('figurki:')).map(n => caches.delete(n)))).then(() => self.registration.unregister())));
   Listę od strony (co aktualne, co już pobrane) wysyła magazyn() w adres.js. */
const NAZWA = 'figurki:' + self.registration.scope, SKROT = /[?&]v=([0-9a-f]{8})$/, nasz = u => u.startsWith(self.registration.scope) && SKROT.exec(u);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
performance.setResourceTimingBufferSize?.(3000);
async function powiedz(e, u, b) { // strona nie widzi, co magazyn wziął z sieci, a logi.js to liczy
  const w = performance.getEntriesByName(u).pop(), n = w && w.transferSize !== undefined ? w.transferSize : b, k = n && await self.clients.get(e.clientId); if (k) k.postMessage({ siec: n });
}
async function schowaj(m, u, r, e) {
  if (r.status !== 200) return; const b = await r.arrayBuffer(); if (e) await powiedz(e, u, b.byteLength); const s = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b)).slice(0, 4)].map(x => x.toString(16).padStart(2, '0')).join('');
  if (s === SKROT.exec(u)[1]) await m.put(u, new Response(b, { headers: { 'content-type': r.headers.get('content-type') || '' } }));
}
const cicho = () => {}; // brak miejsca albo prywatne okno: gra bierze wtedy pliki z sieci
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !nasz(q.url) || q.headers.has('range')) return; // kawałki utworów (range) obsługuje sama przeglądarka
  e.respondWith((async () => {
    const m = await caches.open(NAZWA).catch(cicho), z = m && await m.match(q.url).catch(cicho); if (z) return z;
    const r = await fetch(q); if (m) e.waitUntil(schowaj(m, q.url, r.clone(), e).catch(cicho)); return r;
  })());
});
self.addEventListener('message', e => e.waitUntil((async () => {
  const m = await caches.open(NAZWA), teraz = new Set(e.data.teraz), jest = new Set(); for (const q of await m.keys()) if (teraz.has(q.url)) jest.add(q.url); else await m.delete(q);
  const l = [...new Set(e.data.mam)].filter(u => nasz(u) && teraz.has(u) && !jest.has(u)); // te same pliki ma jeszcze zwykła pamięć przeglądarki, więc nie idą drugi raz z sieci
  await Promise.all([0, 1, 2, 3].map(async () => { while (l.length) { const u = l.shift(); await fetch(u, { cache: 'force-cache' }).then(r => schowaj(m, u, r)).catch(cicho); } }));
})().catch(cicho)));
