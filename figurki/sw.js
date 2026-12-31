'use strict';
/* Magazyn plików gry w telefonie. Zajmuje się adresami ze skrótem treści (?v= i 8 znaków, robi je wersje.py) i samą stroną gry; zapisy i cała reszta idą prosto do sieci.
   Strona idzie zawsze najpierw do sieci, więc nowe wydanie przychodzi jak dawniej. Dopiero gdy sieci nie ma (albo milczy 5 sekund), telefon dostaje ostatnią stronę, która się w nim uruchomiła, razem z jej plikami z magazynu.
   Plik trafia do magazynu tylko wtedy, gdy jego treść zgadza się ze skrótem, więc stary plik, który serwer dał zaraz po publikacji, nie zostanie w telefonie na zawsze.
   Gdyby trzeba było go wyłączyć: opublikować zamiast tego pliku te dwie linie (samo unregister() zostawia w telefonach cały magazyn, 12 MB) i w tym samym wydaniu usunąć oba wywołania magazyn() (gra.js, krainy.js):
     self.addEventListener('install', () => self.skipWaiting());
     self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('figurki:')).map(n => caches.delete(n)))).then(() => self.registration.unregister())));
   Listę od strony (co aktualne, co już pobrane) wysyła magazyn() w adres.js. */
const NAZWA = 'figurki:' + self.registration.scope, SKROT = /[?&]v=([0-9a-f]{8})$/, nasz = u => u.startsWith(self.registration.scope) && SKROT.exec(u);
const STRONA = self.registration.scope + 'strona', toGra = u => /^(index\.html)?$/.test(u.split(/[?#]/)[0].slice(self.registration.scope.length)) && u.startsWith(self.registration.scope), numer = t => +(/name="wydanie" content="[^"]*?(\d+)"/.exec(t) || [0, 0])[1]; // STRONA: pod tym adresem leży w magazynie kopia strony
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
async function strona(q) { // sieć, a bez niej kopia
  const m = await caches.open(NAZWA).catch(cicho), k = async () => m && await m.match(STRONA).catch(cicho); let t; const siec = fetch(q);
  try { const r = await Promise.race([siec, new Promise(d => { t = setTimeout(d, 5e3); })]); if (r && r.status < 500) return r; return await k() || r || await siec; } catch (x) { const z = await k(); if (z) return z; throw x; } finally { clearTimeout(t); siec.catch(cicho); }
}
async function schowajStrone(m, d) { // tylko strona z tym samym numerem wydania co ta, która właśnie działa; zwykle leży jeszcze w pamięci przeglądarki
  const z = await m.match(STRONA); if (z && numer(await z.text()) === d.nr) return;
  for (const cache of ['force-cache', 'no-cache']) { const r = await fetch(d.strona, { cache }).catch(cicho), t = r && r.status === 200 && await r.text(); if (t && numer(t) === d.nr) return m.put(STRONA, new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8' } })); }
}
self.addEventListener('fetch', e => {
  const q = e.request; if (q.mode === 'navigate' && q.method === 'GET' && toGra(q.url)) return e.respondWith(strona(q)); if (q.method !== 'GET' || !nasz(q.url) || q.headers.has('range')) return; // kawałki utworów (range) obsługuje sama przeglądarka
  e.respondWith((async () => {
    const m = await caches.open(NAZWA).catch(cicho), z = m && await m.match(q.url).catch(cicho); if (z) return z;
    const r = await fetch(q); if (m) e.waitUntil(schowaj(m, q.url, r.clone(), e).catch(cicho)); return r;
  })());
});
self.addEventListener('message', e => e.waitUntil((async () => {
  const m = await caches.open(NAZWA), teraz = new Set(e.data.teraz), jest = new Set(); if (e.data.strona) await schowajStrone(m, e.data).catch(cicho); for (const q of await m.keys()) if (q.url === STRONA) continue; else if (teraz.has(q.url)) jest.add(q.url); else await m.delete(q);
  const l = [...new Set(e.data.mam)].filter(u => nasz(u) && teraz.has(u) && !jest.has(u)); // te same pliki ma jeszcze zwykła pamięć przeglądarki, więc nie idą drugi raz z sieci
  await Promise.all([0, 1, 2, 3].map(async () => { while (l.length) { const u = l.shift(); await fetch(u, { cache: 'force-cache' }).then(r => schowaj(m, u, r)).catch(cicho); } }));
})().catch(cicho)));
